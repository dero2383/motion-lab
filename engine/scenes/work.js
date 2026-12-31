/* ============================================================
   MOTION LAB — Escenas de trabajo y energia potencial
   ------------------------------------------------------------
   La masa cae desde el infinito hasta un punto y, en el camino,
   se lee en vivo la energia potencial y el trabajo del campo.
   ============================================================ */

import { el, svgEl, sci } from '../engine.js';

const gsap = window.gsap;

/**
 * Caida de una masa desde el infinito hasta un punto.
 * La lectura (U, W) se calcula en tiempo real a partir de la
 * posicion, de modo que los numeros que aparecen en pantalla son
 * los valores fisicos exactos de cada instante.
 */
export function fallScene(ep, opts = {}) {
  const plane = ep.refs.plane;
  const layer = ep.layer({ class: 'fall-layer' });

  const target = opts.target;
  const dir = opts.dir ?? [-0.7071, -0.7071];
  const far = opts.far ?? 22;
  const start = [target[0] + dir[0] * far, target[1] + dir[1] * far];

  const G = opts.G ?? 6.67e-11;
  const m0 = opts.mass ?? 1.5;
  const sources = opts.sources ?? [];

  const X1 = plane.sx(start[0]);
  const Y1 = plane.sy(start[1]);
  const X2 = plane.sx(target[0]);
  const Y2 = plane.sy(target[1]);
  const L = Math.hypot(X2 - X1, Y2 - Y1);

  const svg = svgEl('svg', {
    viewBox: '0 0 1080 1920',
    width: '1080',
    height: '1920',
    class: 'fall__svg',
  });

  const guide = svgEl('path', { class: 'fall__guide', d: `M${X1},${Y1} L${X2},${Y2}` });

  const trail = svgEl('path', { class: 'fall__path', d: `M${X1},${Y1} L${X2},${Y2}` });
  trail.style.strokeDasharray = `${L} ${L}`;
  trail.style.strokeDashoffset = String(L);

  const glow = svgEl('circle', { class: 'fall__glow', cx: X1, cy: Y1, r: 36 });
  const ball = svgEl('circle', { class: 'fall__ball', cx: X1, cy: Y1, r: 14 });
  const lab = svgEl('text', { class: 'vec-label', x: X1, y: Y1 - 34 });
  /* La etiqueta va encima de la masa y se desvanece al llegar, para no
     chocar con la etiqueta del punto de destino. */
  lab.setAttribute('text-anchor', 'middle');
  lab.textContent = opts.label ?? 'm₀';

  svg.append(guide, trail, glow, ball, lab);
  layer.append(svg);

  /* --- Panel de lectura --- */
  const panel = el('div', { class: 'fall__panel' });
  const head = el('div', { class: 'fall__head' });
  head.innerHTML = opts.head ?? 'Masa de 1,5 kg · desde el infinito';
  const uRow = el('div', { class: 'fall__row' });
  uRow.innerHTML = `<span class="fall__k">Energía potencial</span><span class="fall__v mono">0 J</span>`;
  const wRow = el('div', { class: 'fall__row' });
  wRow.innerHTML = `<span class="fall__k">Trabajo del campo</span><span class="fall__v mono fall__v--hi">0 J</span>`;
  panel.append(head, uRow, wRow);
  layer.append(panel);

  const uEl = uRow.querySelector('.fall__v');
  const wEl = wRow.querySelector('.fall__v');

  /* --- Marca del punto de destino --- */
  if (opts.targetLabel) {
    const ring = svgEl('circle', { class: 'fall__target', cx: X2, cy: Y2, r: 22 });
    const tlab = svgEl('text', { class: 'vec-label', x: X2 + 34, y: Y2 - 16 });
    tlab.textContent = opts.targetLabel;
    svg.append(ring, tlab);
  }

  /* --- Posicion -> fisica --- */
  function place(p) {
    const x = X1 + (X2 - X1) * p;
    const y = Y1 + (Y2 - Y1) * p;

    ball.setAttribute('cx', x);
    ball.setAttribute('cy', y);
    glow.setAttribute('cx', x);
    glow.setAttribute('cy', y);
    lab.setAttribute('x', x);
    lab.setAttribute('y', y - 34);

    const wx = (x - plane.cx) / plane.U;
    const wy = (plane.cy - y) / plane.U;

    let U = 0;
    for (const s of sources) {
      const r = Math.hypot(wx - s.pos[0], wy - s.pos[1]) || 1e-9;
      U -= (G * m0 * s.mass) / r;
    }
    uEl.textContent = `${sci(U)} J`;
    wEl.textContent = `${sci(-U)} J`;
  }

  const state = { p: 0 };
  place(0);

  /* --- Timeline --- */
  const tl = gsap.timeline();
  tl.from(guide, { opacity: 0, duration: 0.7, ease: 'power2.out' }, 0);
  tl.from(panel, { opacity: 0, y: 26, duration: 0.7, ease: 'expo.out' }, 0.25);
  tl.from(lab, { opacity: 0, duration: 0.5 }, 0.3);
  tl.from(glow, { opacity: 0, scale: 0.4, transformOrigin: 'center', duration: 0.6 }, 0.3);
  tl.to(
    state,
    {
      p: 1,
      duration: opts.duration ?? 3.8,
      ease: 'power1.in',
      onUpdate: () => place(state.p),
    },
    0.35
  );
  tl.to(trail, { strokeDashoffset: 0, duration: opts.duration ?? 3.8, ease: 'power1.in' }, 0.35);
  tl.to(lab, { opacity: 0, duration: 0.5, ease: 'power1.out' }, 0.35 + (opts.duration ?? 3.8) * 0.5);
  tl.to(layer, { opacity: 0, duration: 0.45, ease: 'power2.inOut' }, (tl.duration() || 0) + (opts.hold ?? 2.4));

  return { tl };
}

export const scenes = {
  fall: fallScene,
};
