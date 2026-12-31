/* ============================================================
   MOTION LAB — Plano de coordenadas, cuerpos y vectores
   ============================================================ */

import { el, svgEl } from '../engine.js';

const gsap = window.gsap;

/* ------------------------------------------------------------------ */
/* Utilidades geometricas                                               */
/* ------------------------------------------------------------------ */

function arrowHead(x1, y1, x2, y2, size) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const p1 = [x2 - size * Math.cos(a - 0.42), y2 - size * Math.sin(a - 0.42)];
  const p2 = [x2 - size * Math.cos(a + 0.42), y2 - size * Math.sin(a + 0.42)];
  return `M${x2},${y2} L${p1[0].toFixed(2)},${p1[1].toFixed(2)} L${p2[0].toFixed(2)},${p2[1].toFixed(2)} Z`;
}

/* ------------------------------------------------------------------ */
/* Escena: plano de coordenadas + cuerpos                              */
/* ------------------------------------------------------------------ */

export function planeScene(ep, opts = {}) {
  const layer = ep.layer({ class: 'plane-layer' });

  const cx = opts.center?.x ?? 540;
  const cy = opts.center?.y ?? 950;
  const U = opts.unit ?? 92;
  const R = opts.range ?? { xmin: -4.6, xmax: 4.2, ymin: -5.4, ymax: 6.2 };

  const sx = (x) => cx + x * U;
  const sy = (y) => cy - y * U;

  const svg = svgEl('svg', {
    viewBox: '0 0 1080 1920',
    width: '1080',
    height: '1920',
    class: 'plane__svg',
  });

  const cam = svgEl('g', { class: 'plane__cam' });
  const gGrid = svgEl('g', { class: 'plane__g-grid' });
  const gAxis = svgEl('g', { class: 'plane__g-axis' });
  const gVec = svgEl('g', { class: 'plane__g-vec' });
  const gPoints = svgEl('g', { class: 'plane__g-points' });
  const gLabels = svgEl('g', { class: 'plane__g-labels' });

  cam.append(gGrid, gAxis, gVec, gPoints, gLabels);
  svg.append(cam);
  layer.append(svg);

  /* --- Retícula --- */
  const gridLines = [];
  for (let x = Math.ceil(R.xmin); x <= Math.floor(R.xmax); x++) {
    const l = svgEl('line', {
      class: 'plane__grid' + (x % 5 === 0 ? ' plane__grid--major' : ''),
      x1: sx(x), y1: sy(R.ymax), x2: sx(x), y2: sy(R.ymin),
    });
    gGrid.append(l);
    gridLines.push(l);
  }
  for (let y = Math.ceil(R.ymin); y <= Math.floor(R.ymax); y++) {
    const l = svgEl('line', {
      class: 'plane__grid' + (y % 5 === 0 ? ' plane__grid--major' : ''),
      x1: sx(R.xmin), y1: sy(y), x2: sx(R.xmax), y2: sy(y),
    });
    gGrid.append(l);
    gridLines.push(l);
  }

  /* --- Ejes --- */
  const axisEls = [];
  if (opts.showAxes !== false) {
    const axX = svgEl('path', {
      class: 'plane__axis',
      d: `M${sx(R.xmin)},${sy(0)} L${sx(R.xmax + 0.35)},${sy(0)}`,
    });
    const headX = svgEl('path', {
      class: 'plane__arrow',
      d: arrowHead(sx(R.xmax), sy(0), sx(R.xmax + 0.35), sy(0), 13),
    });
    const axY = svgEl('path', {
      class: 'plane__axis',
      d: `M${sx(0)},${sy(R.ymin)} L${sx(0)},${sy(R.ymax + 0.3)}`,
    });
    const headY = svgEl('path', {
      class: 'plane__arrow',
      d: arrowHead(sx(0), sy(R.ymax), sx(0), sy(R.ymax + 0.3), 13),
    });
    gAxis.append(axX, headX, axY, headY);
    axisEls.push(axX, headX, axY, headY);

    for (let x = Math.ceil(R.xmin); x <= Math.floor(R.xmax); x++) {
      if (x === 0) continue;
      const t = svgEl('text', {
        class: 'plane__tick',
        x: sx(x),
        y: sy(0) + 26,
        'text-anchor': 'middle',
      });
      t.textContent = String(x);
      gAxis.append(t);
    }
    for (let y = Math.ceil(R.ymin); y <= Math.floor(R.ymax); y++) {
      if (y === 0) continue;
      const t = svgEl('text', {
        class: 'plane__tick',
        x: sx(0) - 18,
        y: sy(y) + 6,
        'text-anchor': 'end',
      });
      t.textContent = String(y);
      gAxis.append(t);
    }
    const o = svgEl('text', { class: 'plane__origin', x: sx(0) + 16, y: sy(0) + 28 });
    o.textContent = 'O';
    gAxis.append(o);
  }

  /* --- Cuerpos --- */
  const points = {};
  (opts.points || []).forEach((p) => {
    const g = svgEl('g', { class: 'body-g', 'data-id': p.id });
    const X = sx(p.pos[0]);
    const Y = sy(p.pos[1]);
    const rr = p.radius ?? 15;

    const ring = svgEl('circle', { class: 'body-ring', cx: X, cy: Y, r: rr, stroke: p.color });
    const dot = svgEl('circle', { class: 'body-dot', cx: X, cy: Y, r: rr, fill: p.color });
    dot.style.setProperty('--dot-glow', p.color);

    const name = svgEl('text', { class: 'body-label', x: X + rr + 14, y: Y - 8, fill: p.color });
    name.textContent = p.name;

    const sub = svgEl('text', { class: 'body-sub', x: X + rr + 15, y: Y + 20 });
    sub.textContent = p.sub || '';

    g.append(ring, dot, name, sub);
    gPoints.append(g);
    points[p.id] = { g, dot, ring, name, sub, X, Y, color: p.color, pos: p.pos };
  });

  /* --- API --- */
  const api = {
    svg, cam, gVec, gLabels, sx, sy, U, cx, cy, points,

    addVector(spec) {
      const from = spec.from;
      const to = spec.to;
      const X1 = sx(from[0]);
      const Y1 = sy(from[1]);
      const X2 = sx(to[0]);
      const Y2 = sy(to[1]);
      const len = Math.hypot(X2 - X1, Y2 - Y1);

      const g = svgEl('g', { class: 'vec-g', 'data-id': spec.id || '' });
      const line = svgEl('path', {
        class: 'vec',
        d: `M${X1.toFixed(2)},${Y1.toFixed(2)} L${X2.toFixed(2)},${Y2.toFixed(2)}`,
        stroke: spec.color,
        'stroke-width': spec.width ?? 5,
      });
      if (spec.dashed) line.setAttribute('stroke-dasharray', '14 12');
      line.style.strokeDasharray = `${len} ${len}`;
      line.style.strokeDashoffset = String(len);

      const head = svgEl('path', {
        class: 'vec',
        d: arrowHead(X1, Y1, X2, Y2, spec.headSize ?? 17),
        fill: spec.color,
        stroke: 'none',
      });

      g.append(line, head);
      gVec.append(g);

      let labelEl = null;
      if (spec.label) {
        labelEl = svgEl('text', {
          class: 'vec-label',
          x: spec.labelAt?.[0] ?? (X1 + X2) / 2,
          y: spec.labelAt?.[1] ?? (Y1 + Y2) / 2,
          fill: spec.color,
          'text-anchor': spec.anchor || 'middle',
        });
        labelEl.textContent = spec.label;
        gLabels.append(labelEl);
      }

      return { g, line, head, labelEl, len, X1, Y1, X2, Y2 };
    },

    emphasize(ids) {
      const keep = new Set(ids);
      for (const [id, p] of Object.entries(points)) {
        gsap.to(p.g, {
          opacity: keep.has(id) ? 1 : 0.16,
          duration: 0.6,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
    },

    pulse(id) {
      const p = points[id];
      if (!p) return null;
      gsap.fromTo(
        p.ring,
        { opacity: 0.9, scale: 0.5, transformOrigin: 'center' },
        { opacity: 0, scale: 2.6, duration: 1.4, ease: 'power2.out' }
      );
      return p;
    },

    focus(worldPoint, zoom = 1.12) {
      const tx = cx - sx(worldPoint[0]) * zoom + cx * (1 - zoom);
      const ty = cy - sy(worldPoint[1]) * zoom + cy * (1 - zoom);
      gsap.to(cam, { scale: zoom, x: tx, y: ty, duration: 1.2, ease: 'power3.inOut' });
    },

    resetCamera() {
      gsap.to(cam, { scale: 1, x: 0, y: 0, duration: 1.1, ease: 'power3.inOut' });
    },
  };

  ep.refs.plane = api;

  /* --- Timeline de entrada --- */
  const tl = gsap.timeline();
  tl.from(gridLines, { opacity: 0, duration: 0.7, ease: 'power2.out', stagger: 0.012 }, 0);
  tl.from(axisEls, { opacity: 0, duration: 0.7, ease: 'power2.out', stagger: 0.07 }, 0.16);
  tl.from(gAxis.querySelectorAll('text'), { opacity: 0, duration: 0.5, stagger: 0.014 }, 0.3);

  const bodyGroups = Object.values(points).map((p) => p.g);
  tl.from(
    bodyGroups,
    {
      opacity: 0,
      scale: 0,
      transformOrigin: 'center',
      duration: 0.85,
      ease: 'back.out(2.2)',
      stagger: 0.16,
    },
    0.42
  );
  tl.to({}, { duration: opts.hold ?? 1.2 });

  return { tl };
}

/* ------------------------------------------------------------------ */
/* Escena: dibuja un vector ya calculado                                */
/* ------------------------------------------------------------------ */

export function vectorScene(ep, opts = {}) {
  const plane = ep.refs.plane;
  const v = plane.addVector(opts);

  const drawDur = opts.drawDuration ?? 0.9;

  const tl = gsap.timeline();
  tl.fromTo(
    v.line,
    { strokeDashoffset: v.len },
    { strokeDashoffset: 0, duration: drawDur, ease: 'power2.inOut' },
    0
  );
  tl.from(v.head, { scale: 0, transformOrigin: 'center', duration: 0.45, ease: 'back.out(3)' }, drawDur * 0.82);
  if (v.labelEl) {
    tl.from(v.labelEl, { opacity: 0, y: -10, duration: 0.55, ease: 'expo.out' }, drawDur * 0.95);
  }
  tl.to({}, { duration: opts.hold ?? 1.4 });

  return { tl };
}

/* ------------------------------------------------------------------ */
/* Escena: triangulo de suma de vectores (inset)                       */
/* ------------------------------------------------------------------ */

export function vectorSumScene(ep, opts = {}) {
  const layer = ep.layer({ class: 'sum-layer' });

  const wrap = el('div', { class: 'sum' });
  const head = el('div', { class: 'kicker' });
  head.innerHTML = `<span class="kicker__dot"></span>${opts.kicker || 'Suma de vectores'}`;

  const panel = el('div', { class: 'sum__panel' });

  const W = 900;
  const H = 520;
  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'sum__svg' });

  const OX = 120;
  const OY = 250;
  const S = opts.scale ?? 46;

  const a = opts.a;
  const b = opts.b;
  const sum = opts.sum;

  const ax = (x) => OX + x * S;
  const ay = (y) => OY - y * S;

  const gA = svgEl('g');
  const gB = svgEl('g');
  const gS = svgEl('g');

  const mkArrow = (x1, y1, x2, y2, color, width, dash) => {
    const len = Math.hypot(x2 - x1, y2 - y1);
    const line = svgEl('path', {
      d: `M${x1.toFixed(2)},${y1.toFixed(2)} L${x2.toFixed(2)},${y2.toFixed(2)}`,
      class: 'vec',
      stroke: color,
      'stroke-width': width,
    });
    if (dash) line.setAttribute('stroke-dasharray', '12 10');
    line.style.strokeDasharray = `${len} ${len}`;
    line.style.strokeDashoffset = String(len);
    const head = svgEl('path', {
      d: arrowHead(x1, y1, x2, y2, 16),
      class: 'vec',
      fill: color,
      stroke: 'none',
    });
    return { line, head, len };
  };

  const ax1 = ax(0);
  const ay1 = ay(0);
  const bx = ax1 + a.x * S;
  const by = ay1 - a.y * S;
  const cx2 = bx + b.x * S;
  const cy2 = by - b.y * S;

  const vA = mkArrow(ax1, ay1, bx, by, a.color, 6);
  const vB = mkArrow(bx, by, cx2, cy2, b.color, 6);
  const vS = mkArrow(ax1, ay1, cx2, cy2, sum.color, 7, true);

  gA.append(vA.line, vA.head);
  gB.append(vB.line, vB.head);
  gS.append(vS.line, vS.head);

  const lbl = (x, y, text, color, anchor = 'middle', dy = -18) => {
    const t = svgEl('text', { class: 'vec-label', x, y: y + dy, fill: color, 'text-anchor': anchor });
    t.textContent = text;
    return t;
  };
  const la = lbl((ax1 + bx) / 2, (ay1 + by) / 2, a.label, a.color);
  const lb = lbl((bx + cx2) / 2, (by + cy2) / 2, b.label, b.color);
  const ls = lbl((ax1 + cx2) / 2, (ay1 + cy2) / 2 + 46, sum.label, sum.color);

  const dotA = svgEl('circle', { cx: ax1, cy: ay1, r: 7, fill: 'rgba(255,255,255,.55)' });
  const dotB = svgEl('circle', { cx: bx, cy: by, r: 7, fill: 'rgba(255,255,255,.55)' });
  const dotC = svgEl('circle', { cx: cx2, cy: cy2, r: 9, fill: sum.color });

  svg.append(gA, gB, gS, dotA, dotB, dotC, la, lb, ls);
  panel.append(svg);

  const note = el('p', { class: 'sum__note' });
  note.innerHTML = opts.note || 'Esquema a escala relativa: <b>B</b> domina porque está mucho más cerca.';

  wrap.append(head, panel, note);
  layer.append(wrap);

  const tl = gsap.timeline();
  tl.from(head, { opacity: 0, x: -20, duration: 0.6, ease: 'expo.out' }, 0);
  tl.from(panel, { opacity: 0, y: 34, duration: 0.85, ease: 'expo.out' }, 0.14);
  tl.from(vA.line, { strokeDashoffset: vA.len }, { strokeDashoffset: 0, duration: 0.85, ease: 'power2.inOut' }, 0.5);
  tl.from(vA.head, { scale: 0, transformOrigin: 'center', duration: 0.4, ease: 'back.out(3)' }, 1.25);
  tl.from(la, { opacity: 0, duration: 0.4 }, 1.35);
  tl.from(vB.line, { strokeDashoffset: vB.len }, { strokeDashoffset: 0, duration: 0.85, ease: 'power2.inOut' }, 1.7);
  tl.from(vB.head, { scale: 0, transformOrigin: 'center', duration: 0.4, ease: 'back.out(3)' }, 2.45);
  tl.from(lb, { opacity: 0, duration: 0.4 }, 2.55);
  tl.from(vS.line, { strokeDashoffset: vS.len }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' }, 3.1);
  tl.from(vS.head, { scale: 0, transformOrigin: 'center', duration: 0.45, ease: 'back.out(3)' }, 3.9);
  tl.from(dotC, { scale: 0, transformOrigin: 'center', duration: 0.4, ease: 'back.out(3)' }, 3.9);
  tl.from(ls, { opacity: 0, duration: 0.5 }, 4.05);
  tl.from(note, { opacity: 0, y: 16, duration: 0.6, ease: 'expo.out' }, 4.3);
  tl.to(layer, { opacity: 0, duration: 0.45, ease: 'power2.inOut' }, (tl.duration() || 0) + (opts.hold ?? 2.4));

  return { tl };
}

/* ------------------------------------------------------------------ */
/* Escena: ficha de resultado sobre el plano                            */
/* ------------------------------------------------------------------ */

export function resultCardScene(ep, opts = {}) {
  const layer = ep.layer({ class: 'result-layer' });

  const wrap = el('div', { class: 'resultwrap' });
  const card = el('div', { class: 'result' });
  if (opts.color) card.style.setProperty('--res', opts.color);

  const k = el('div', { class: 'result__k' });
  k.textContent = opts.label || 'Resultado';

  const v = el('div', { class: 'result__v' });
  v.innerHTML = opts.value || '';

  const s = el('div', { class: 'result__sub' });
  s.innerHTML = opts.sub || '';

  card.append(k, v);
  if (opts.sub) card.append(s);
  wrap.append(card);
  layer.append(wrap);

  const tl = gsap.timeline();
  tl.from(card, { opacity: 0, y: 46, scale: 0.95, duration: 0.85, ease: 'expo.out' }, 0);
  tl.from(k, { opacity: 0, duration: 0.4 }, 0.3);
  tl.from(v, { opacity: 0, y: 16, duration: 0.6, ease: 'expo.out' }, 0.36);
  if (opts.sub) tl.from(s, { opacity: 0, y: 12, duration: 0.5 }, 0.6);
  tl.to(layer, { opacity: 0, duration: 0.45, ease: 'power2.inOut' }, (tl.duration() || 0) + (opts.hold ?? 2.6));

  return { tl };
}

/* ------------------------------------------------------------------ */
/* Escena: anotacion flotante sobre el plano                           */
/* ------------------------------------------------------------------ */

export function annotationScene(ep, opts = {}) {
  const layer = ep.layer({ class: 'anno-layer' });

  const box = el('div', { class: 'anno' });
  box.innerHTML = `<div class="anno__title">${opts.title || ''}</div><div class="anno__body">${opts.body || ''}</div>`;
  if (opts.color) box.style.setProperty('--an', opts.color);
  box.style.left = `${opts.x ?? 64}px`;
  box.style.top = `${opts.y ?? 1400}px`;
  if (opts.width) box.style.width = `${opts.width}px`;

  layer.append(box);

  const tl = gsap.timeline();
  tl.from(box, { opacity: 0, y: 24, scale: 0.96, duration: 0.7, ease: 'expo.out' }, 0);
  tl.from(box.querySelector('.anno__title'), { opacity: 0, y: 10, duration: 0.5 }, 0.2);
  tl.from(box.querySelector('.anno__body'), { opacity: 0, y: 10, duration: 0.5 }, 0.32);
  tl.to(layer, { opacity: 0, duration: 0.45, ease: 'power2.inOut' }, (tl.duration() || 0) + (opts.hold ?? 2.2));

  return { tl };
}

/* ------------------------------------------------------------------ */
/* Escena: par de fuerzas accion-reaccion sobre el plano                */
/* ------------------------------------------------------------------ */

export function forcePairScene(ep, opts = {}) {
  const plane = ep.refs.plane;
  const layer = ep.layer({ class: 'anno-layer' });

  const from = opts.from;
  const to = opts.to;
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const L = Math.hypot(dx, dy) || 1;

  /* Perpendicular en mundo (y hacia arriba) y su equivalente en pantalla */
  const wx = dy / L;
  const wy = -dx / L;
  const sx = wx;
  const sy = -wy;
  const off = opts.offset ?? 0.62;

  const a = [from[0] + wx * off, from[1] + wy * off];
  const b = [to[0] + wx * off, to[1] + wy * off];
  const c = [to[0] - wx * off, to[1] - wy * off];
  const d = [from[0] - wx * off, from[1] - wy * off];

  const v1 = plane.addVector({
    from: a,
    to: b,
    color: opts.colorA,
    width: 5,
    label: opts.labelA,
    anchor: 'middle',
  });
  const v2 = plane.addVector({
    from: c,
    to: d,
    color: opts.colorB,
    width: 5,
    label: opts.labelB,
    anchor: 'middle',
  });

  /* Etiquetas: al lado opuesto de cada flecha */
  const gap = opts.labelGap ?? 46;
  const m1 = [(plane.sx(a[0]) + plane.sx(b[0])) / 2, (plane.sy(a[1]) + plane.sy(b[1])) / 2];
  const m2 = [(plane.sx(c[0]) + plane.sx(d[0])) / 2, (plane.sy(c[1]) + plane.sy(d[1])) / 2];
  if (v1.labelEl) v1.labelEl.setAttribute('x', m1[0] + sx * gap);
  if (v1.labelEl) v1.labelEl.setAttribute('y', m1[1] + sy * gap);
  if (v2.labelEl) v2.labelEl.setAttribute('x', m2[0] - sx * gap);
  if (v2.labelEl) v2.labelEl.setAttribute('y', m2[1] - sy * gap);

  /* Caja de idea */
  const box = el('div', { class: 'anno' });
  box.innerHTML = `<div class="anno__title">${opts.title || 'Tercera ley de Newton'}</div><div class="anno__body">${
    opts.body || ''
  }</div>`;
  box.style.left = `${opts.x ?? 64}px`;
  box.style.top = `${opts.y ?? 1470}px`;
  box.style.width = `${opts.width ?? 952}px`;
  layer.append(box);

  const tl = gsap.timeline();
  tl.fromTo(
    v1.line,
    { strokeDashoffset: v1.len },
    { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' },
    0
  );
  tl.from(v1.head, { scale: 0, transformOrigin: 'center', duration: 0.45, ease: 'back.out(3)' }, 0.74);
  if (v1.labelEl) tl.from(v1.labelEl, { opacity: 0, duration: 0.45 }, 0.9);
  tl.fromTo(
    v2.line,
    { strokeDashoffset: v2.len },
    { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' },
    0.75
  );
  tl.from(v2.head, { scale: 0, transformOrigin: 'center', duration: 0.45, ease: 'back.out(3)' }, 1.49);
  if (v2.labelEl) tl.from(v2.labelEl, { opacity: 0, duration: 0.45 }, 1.65);
  tl.from(box, { opacity: 0, y: 26, duration: 0.7, ease: 'expo.out' }, 1.5);
  tl.to(layer, { opacity: 0, duration: 0.45, ease: 'power2.inOut' }, (tl.duration() || 0) + (opts.hold ?? 2.4));

  return { tl };
}

export const scenes = {
  plane: planeScene,
  vector: vectorScene,
  vectorSum: vectorSumScene,
  resultCard: resultCardScene,
  annotation: annotationScene,
  forcePair: forcePairScene,
};
