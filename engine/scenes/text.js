/* ============================================================
   MOTION LAB — Escenas tipograficas, de dato y de calculo
   ============================================================ */

import { el, splitWords, countUp, tex } from '../engine.js';

const gsap = window.gsap;

/* ------------------------------------------------------------------ */
/* Utilidad: envolver una escena en una capa con safe-area             */
/* ------------------------------------------------------------------ */

function sceneLayer(ep, opts = {}) {
  const layer = ep.layer({ class: 'scene' + (opts.class ? ' ' + opts.class : '') });
  const wrap = el('div', {
    class: 'wrap' + (opts.align === 'top' ? ' wrap--top' : ''),
    style: opts.style || '',
  });
  layer.appendChild(wrap);
  return { layer, wrap };
}

/* ------------------------------------------------------------------ */
/* Portada: kicker + titulo + bajada                                   */
/* ------------------------------------------------------------------ */

export function titleScene(ep, opts = {}) {
  const { layer, wrap } = sceneLayer(ep, { align: opts.align || 'center' });

  const kicker = el(
    'div',
    { class: 'kicker' },
    `<span class="kicker__dot"></span>${opts.kicker || 'Física · 2º Bachillerato'}`
  );
  const h1 = el('h1', { class: 'display' + (opts.small ? ' display--md' : '') });
  h1.innerHTML = opts.title || '';
  const sub = el('p', { class: 'sub' });
  sub.innerHTML = opts.sub || '';
  const rule = el('div', { class: 'rule' });

  wrap.append(kicker, h1);
  if (opts.sub) wrap.append(sub);
  wrap.append(rule);

  const words = splitWords(h1);

  const tl = gsap.timeline();
  tl.from(kicker, { opacity: 0, x: -24, duration: 0.7, ease: 'expo.out' }, 0);
  tl.from(
    words,
    {
      opacity: 0,
      y: 56,
      filter: 'blur(10px)',
      duration: 0.95,
      ease: 'expo.out',
      stagger: 0.05,
    },
    0.18
  );
  if (opts.sub) {
    tl.from(sub, { opacity: 0, y: 26, duration: 0.8, ease: 'expo.out' }, 0.62);
  }
  tl.from(rule, { scaleX: 0, duration: 1.1, ease: 'expo.out' }, 0.75);
  tl.to(layer, { opacity: 0, duration: 0.5, ease: 'power2.inOut' }, (tl.duration() || 0) + (opts.hold ?? 2.6));

  ep.refs.titleLayer = layer;
  return { tl };
}

/* ------------------------------------------------------------------ */
/* Pregunta de entrada                                                  */
/* ------------------------------------------------------------------ */

export function hookScene(ep, opts = {}) {
  const { layer, wrap } = sceneLayer(ep, { align: 'center' });

  const q = el('h2', { class: 'display display--md' });
  q.innerHTML = opts.question || '';
  const a = el('p', { class: 'sub' });
  a.innerHTML = opts.answer || '';
  const accent = el('div', { class: 'hook__accent' });

  wrap.append(accent, q);
  if (opts.answer) wrap.append(a);

  const words = splitWords(q);

  const tl = gsap.timeline();
  tl.from(accent, { scaleX: 0, duration: 0.8, ease: 'expo.out' }, 0);
  tl.from(
    words,
    { opacity: 0, y: 44, duration: 0.85, ease: 'expo.out', stagger: 0.035 },
    0.12
  );
  if (opts.answer) {
    tl.from(a, { opacity: 0, y: 22, duration: 0.8, ease: 'expo.out' }, 0.7);
  }
  tl.to(layer, { opacity: 0, duration: 0.45, ease: 'power2.inOut' }, (tl.duration() || 0) + (opts.hold ?? 2.2));

  return { tl };
}

/* ------------------------------------------------------------------ */
/* Bloque de datos del enunciado                                        */
/* ------------------------------------------------------------------ */

export function datasetScene(ep, opts = {}) {
  const { layer, wrap } = sceneLayer(ep, { align: 'center' });

  const head = el('div', { class: 'kicker' });
  head.innerHTML = `<span class="kicker__dot"></span>${opts.kicker || 'Datos del enunciado'}`;

  const list = el('div', { class: 'dataset' });

  (opts.rows || []).forEach((row) => {
    const r = el('div', { class: 'dsrow' });
    const dot = el('span', { class: 'dsrow__dot' });
    dot.style.background = row.color;
    dot.style.boxShadow = `0 0 16px ${row.color}`;
    const name = el('span', { class: 'dsrow__name' });
    name.textContent = row.name;
    const pairs = el('span', { class: 'dsrow__pairs mono' });
    pairs.innerHTML = row.pairs.map((p) => `${p[0]} = ${p[1]}`).join('   ·   ');
    r.append(dot, name, pairs);
    list.append(r);
  });

  wrap.append(head, list);

  const tl = gsap.timeline();
  tl.from(head, { opacity: 0, x: -20, duration: 0.6, ease: 'expo.out' }, 0);
  tl.from(
    list.children,
    { opacity: 0, x: -30, duration: 0.75, ease: 'expo.out', stagger: 0.1 },
    0.16
  );
  tl.to(layer, { opacity: 0, duration: 0.45, ease: 'power2.inOut' }, (tl.duration() || 0) + (opts.hold ?? 2.4));

  return { tl };
}

/* ------------------------------------------------------------------ */
/* Formula conKaTeX + leyenda de simbolos                              */
/* ------------------------------------------------------------------ */

export function formulaScene(ep, opts = {}) {
  const { layer, wrap } = sceneLayer(ep, { align: 'center' });

  const head = el('div', { class: 'kicker' });
  head.innerHTML = `<span class="kicker__dot"></span>${opts.kicker || 'La ley de Newton'}`;

  const box = el('div', { class: 'formula formula--sm' });
  tex(box, opts.tex || 'F = G\\frac{m_1 m_2}{r^2}');

  const keys = el('div', { class: 'keys' });
  (opts.keys || []).forEach((k) => {
    const row = el('div', { class: 'key' });
    row.innerHTML = `<span class="key__sym mono">${k.sym}</span><span class="key__txt">${k.text}</span><span class="key__val mono">${k.value}</span>`;
    keys.append(row);
  });

  wrap.append(head, box);
  if (opts.keys) wrap.append(keys);

  const tl = gsap.timeline();
  tl.from(head, { opacity: 0, x: -20, duration: 0.6, ease: 'expo.out' }, 0);
  tl.from(box, { opacity: 0, y: 30, scale: 0.94, duration: 0.9, ease: 'expo.out' }, 0.14);
  if (opts.keys) {
    tl.from(
      keys.children,
      { opacity: 0, y: 18, duration: 0.6, ease: 'power3.out', stagger: 0.09 },
      0.55
    );
  }
  tl.to(layer, { opacity: 0, duration: 0.45, ease: 'power2.inOut' }, (tl.duration() || 0) + (opts.hold ?? 2.8));

  return { tl };
}

/* ------------------------------------------------------------------ */
/* Lineas de calculo secuenciales                                      */
/* ------------------------------------------------------------------ */

export function calcScene(ep, opts = {}) {
  const { layer, wrap } = sceneLayer(ep, {
    align: opts.align || 'center',
    class: opts.position === 'bottom' ? 'scene--bottom' : '',
  });

  const head = el('div', { class: 'kicker' });
  head.innerHTML = `<span class="kicker__dot"></span>${opts.kicker || 'Desarrollo'}`;

  const stack = el('div', { class: 'calc' });

  (opts.lines || []).forEach((ln, i) => {
    const row = el('div', { class: 'calc__line' + (ln.hi ? ' calc__line--hi' : '') });
    if (ln.tex) {
      const t = el('span', { class: 'calc__tex' });
      tex(t, ln.tex, false);
      row.append(t);
    } else {
      row.innerHTML = ln.text || '';
    }
    stack.append(row);
  });

  wrap.append(head, stack);

  const tl = gsap.timeline();
  tl.from(head, { opacity: 0, x: -20, duration: 0.6, ease: 'expo.out' }, 0);
  tl.from(
    stack.children,
    {
      opacity: 0,
      x: -26,
      duration: 0.7,
      ease: 'expo.out',
      stagger: opts.stagger ?? 0.34,
    },
    0.18
  );
  tl.to(layer, { opacity: 0, duration: 0.45, ease: 'power2.inOut' }, (tl.duration() || 0) + (opts.hold ?? 2.6));

  return { tl };
}

/* ------------------------------------------------------------------ */
/* Resumen de resultados                                                */
/* ------------------------------------------------------------------ */

export function recapScene(ep, opts = {}) {
  const { layer, wrap } = sceneLayer(ep, { align: 'center', class: 'scene--scrim' });

  const head = el('div', { class: 'kicker' });
  head.innerHTML = `<span class="kicker__dot"></span>${opts.kicker || 'Lo que hay que saber'}`;

  const list = el('div', { class: 'recap' });

  (opts.rows || []).forEach((row) => {
    const r = el('div', { class: 'recap__row' });
    r.innerHTML = `<span class="recap__k">${row.k}</span><span class="recap__v mono">${row.v}</span>`;
    if (row.color) r.style.setProperty('--rc', row.color);
    list.append(r);
  });

  wrap.append(head, list);

  const tl = gsap.timeline();
  tl.from(head, { opacity: 0, x: -20, duration: 0.6, ease: 'expo.out' }, 0);
  tl.from(
    list.children,
    { opacity: 0, y: 26, duration: 0.75, ease: 'expo.out', stagger: 0.12 },
    0.16
  );
  tl.to(layer, { opacity: 0, duration: 0.45, ease: 'power2.inOut' }, (tl.duration() || 0) + (opts.hold ?? 2.6));

  return { tl };
}

/* ------------------------------------------------------------------ */
/* Cierre                                                               */
/* ------------------------------------------------------------------ */

export function outroScene(ep, opts = {}) {
  const { layer, wrap } = sceneLayer(ep, { align: 'center', class: 'scene--scrim' });

  const kicker = el('div', { class: 'kicker' });
  kicker.innerHTML = `<span class="kicker__dot"></span>${opts.kicker || 'Continúa'}`;

  const h = el('h2', { class: 'title' });
  h.innerHTML = opts.title || '';

  const s = el('p', { class: 'body' });
  s.innerHTML = opts.sub || '';

  const rule = el('div', { class: 'rule' });

  const badge = el('div', { class: 'outro__badge' });
  badge.innerHTML = opts.badge || 'Física · 2º Bachillerato';

  wrap.append(kicker, h);
  if (opts.sub) wrap.append(s);
  wrap.append(rule, badge);

  const tl = gsap.timeline();
  tl.from(kicker, { opacity: 0, x: -20, duration: 0.6, ease: 'expo.out' }, 0);
  tl.from(h, { opacity: 0, y: 34, duration: 0.85, ease: 'expo.out' }, 0.12);
  if (opts.sub) tl.from(s, { opacity: 0, y: 20, duration: 0.7, ease: 'expo.out' }, 0.4);
  tl.from(rule, { scaleX: 0, duration: 0.9, ease: 'expo.out' }, 0.55);
  tl.from(badge, { opacity: 0, y: 16, duration: 0.7, ease: 'expo.out' }, 0.7);

  return { tl };
}

/* ------------------------------------------------------------------ */
/* Pasos numerados                                                     */
/* ------------------------------------------------------------------ */

export function stepsScene(ep, opts = {}) {
  const { layer, wrap } = sceneLayer(ep, { align: opts.align || 'center' });

  const head = el('div', { class: 'kicker' });
  head.innerHTML = `<span class="kicker__dot"></span>${opts.kicker || 'Procedimiento'}`;

  const list = el('div', { class: 'steps' });
  (opts.steps || []).forEach((s, i) => {
    const row = el('div', { class: 'step' });
    row.innerHTML = `<span class="step__n">${i + 1}</span><span class="step__t">${s}</span>`;
    list.append(row);
  });

  wrap.append(head, list);

  const tl = gsap.timeline();
  tl.from(head, { opacity: 0, x: -20, duration: 0.6, ease: 'expo.out' }, 0);
  tl.from(
    list.children,
    { opacity: 0, x: -26, duration: 0.7, ease: 'expo.out', stagger: 0.13 },
    0.16
  );
  tl.to(layer, { opacity: 0, duration: 0.45, ease: 'power2.inOut' }, (tl.duration() || 0) + (opts.hold ?? 2.4));

  return { tl };
}

export const scenes = {
  title: titleScene,
  hook: hookScene,
  dataset: datasetScene,
  formula: formulaScene,
  calc: calcScene,
  recap: recapScene,
  outro: outroScene,
  steps: stepsScene,
};
