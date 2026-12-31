/* ============================================================
   MOTION LAB — Panel de campo: suma vectorial en el punto P
   Las longitudes respetan las magnitudes reales (a escala
   relativa) para que se vea que B domina el resultado.
   ============================================================ */

import { el, svgEl } from '../engine.js';

const gsap = window.gsap;

function headPath(x1, y1, x2, y2, size) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const p1 = [x2 - size * Math.cos(a - 0.42), y2 - size * Math.sin(a - 0.42)];
  const p2 = [x2 - size * Math.cos(a + 0.42), y2 - size * Math.sin(a + 0.42)];
  return `M${x2},${y2} L${p1[0].toFixed(2)},${p1[1].toFixed(2)} L${p2[0].toFixed(2)},${p2[1].toFixed(2)} Z`;
}

export function fieldPanelScene(ep, opts = {}) {
  const layer = ep.layer({ class: 'field-layer' });

  const wrap = el('div', { class: 'field' });
  const head = el('div', { class: 'kicker' });
  head.innerHTML = `<span class="kicker__dot"></span>${opts.kicker || 'El campo en el punto P'}`;

  const panel = el('div', { class: 'field__panel' });

  const W = 900;
  const H = 560;
  const PX = 430;
  const PY = 170;
  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'field__svg' });

  // Escala: la magnitud mayor ocupa REF px
  const REF = opts.ref ?? 250;
  const scale = REF / Math.max(opts.a.mag, opts.b.mag, opts.sum.mag);

  const mk = (vec, color, width, dashed) => {
    const len = vec.mag * scale;
    const ux = vec.ux;
    const uy = vec.uy; // ya en coordenadas de pantalla (y hacia abajo)
    const x2 = PX + ux * len;
    const y2 = PY + uy * len;
    const line = svgEl('path', {
      d: `M${PX},${PY} L${x2.toFixed(2)},${y2.toFixed(2)}`,
      class: 'vec',
      stroke: color,
      'stroke-width': width,
    });
    if (dashed) line.setAttribute('stroke-dasharray', '13 11');
    line.style.strokeDasharray = `${len} ${len}`;
    line.style.strokeDashoffset = String(len);
    const head = svgEl('path', {
      d: headPath(PX, PY, x2, y2, 17),
      class: 'vec',
      fill: color,
      stroke: 'none',
    });
    return { line, head, len, x2, y2 };
  };

  const vA = mk(opts.a, opts.a.color, 6, false);
  const vB = mk(opts.b, opts.b.color, 6, false);
  const vS = mk(opts.sum, opts.sum.color, 7, true);

  // Guias del paralelogramo
  const guide1 = svgEl('path', {
    d: `M${vA.x2.toFixed(2)},${vA.y2.toFixed(2)} L${vS.x2.toFixed(2)},${vS.y2.toFixed(2)}`,
    class: 'vec guide',
    stroke: 'rgba(255,255,255,.22)',
    'stroke-width': 1.5,
  });
  const guide2 = svgEl('path', {
    d: `M${vB.x2.toFixed(2)},${vB.y2.toFixed(2)} L${vS.x2.toFixed(2)},${vS.y2.toFixed(2)}`,
    class: 'vec guide',
    stroke: 'rgba(255,255,255,.22)',
    'stroke-width': 1.5,
  });

  // Punto P
  const dotP = svgEl('circle', { cx: PX, cy: PY, r: 10, fill: '#fff' });
  const lblP = svgEl('text', {
    class: 'vec-label',
    x: PX + 20,
    y: PY - 14,
    fill: '#fff',
  });
  lblP.textContent = 'P';

  // Etiquetas cortas de cada vector
  const tag = (x, y, text, color, anchor = 'middle') => {
    const t = svgEl('text', {
      class: 'vec-label',
      x,
      y,
      fill: color,
      'text-anchor': anchor,
    });
    t.textContent = text;
    return t;
  };
  const tA = tag(vA.x2 + 42, vA.y2 + 6, 'gA', opts.a.color, 'start');
  const tB = tag(vB.x2 - 16, vB.y2 + 4, 'gB', opts.b.color, 'end');
  const tS = tag(vS.x2 + 16, vS.y2 + 30, 'gP', opts.sum.color, 'start');

  svg.append(guide1, guide2, vA.line, vA.head, vB.line, vB.head, vS.line, vS.head, dotP, lblP, tA, tB, tS);
  panel.append(svg);

  // Leyenda con magnitudes
  const legend = el('div', { class: 'field__legend' });
  [opts.a, opts.b, opts.sum].forEach((v) => {
    const item = el('div', { class: 'legend__item' });
    item.innerHTML = `<span class="legend__key" style="--lc:${v.color}">${v.label}</span><span class="legend__val mono">${v.text}</span>`;
    legend.append(item);
  });

  const note = el('p', { class: 'field__note' });
  note.innerHTML = opts.note || '';

  wrap.append(head, panel, legend);
  if (opts.note) wrap.append(note);
  layer.append(wrap);

  const tl = gsap.timeline();
  tl.from(head, { opacity: 0, x: -20, duration: 0.6, ease: 'expo.out' }, 0);
  tl.from(panel, { opacity: 0, y: 30, duration: 0.8, ease: 'expo.out' }, 0.12);
  tl.from(dotP, { scale: 0, transformOrigin: 'center', duration: 0.4, ease: 'back.out(3)' }, 0.3);

  tl.from(vA.line, { strokeDashoffset: vA.len }, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.inOut' }, 0.45);
  tl.from(vA.head, { scale: 0, transformOrigin: 'center', duration: 0.4, ease: 'back.out(3)' }, 1.15);
  tl.from(tA, { opacity: 0, duration: 0.4 }, 1.2);

  tl.from(vB.line, { strokeDashoffset: vB.len }, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.inOut' }, 1.55);
  tl.from(vB.head, { scale: 0, transformOrigin: 'center', duration: 0.4, ease: 'back.out(3)' }, 2.25);
  tl.from(tB, { opacity: 0, duration: 0.4 }, 2.3);

  tl.from(vS.line, { strokeDashoffset: vS.len }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' }, 2.9);
  tl.from(vS.head, { scale: 0, transformOrigin: 'center', duration: 0.45, ease: 'back.out(3)' }, 3.7);
  tl.from(tS, { opacity: 0, duration: 0.4 }, 3.8);
  tl.from([guide1, guide2], { opacity: 0, duration: 0.6 }, 3.5);

  tl.from(legend.children, { opacity: 0, y: 16, duration: 0.55, ease: 'expo.out', stagger: 0.1 }, 3.9);
  if (opts.note) tl.from(note, { opacity: 0, y: 14, duration: 0.55, ease: 'expo.out' }, 4.3);

  tl.to(layer, { opacity: 0, duration: 0.45, ease: 'power2.inOut' }, (tl.duration() || 0) + (opts.hold ?? 2.6));

  return { tl };
}

export const scenes = {
  fieldPanel: fieldPanelScene,
};
