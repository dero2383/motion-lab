/* ============================================================
   MOTION LAB — Motor de episodios
   ------------------------------------------------------------
   Idea central: TODO el movimiento vive en un único timeline
   maestro en estado "paused". La pagina expone window.__seek(t),
   de modo que el renderizador puede pedir el frame exacto t/fps
   sin depender del tiempo real. Resultado: renders
   reproducibles frame a frame, sin dropped frames ni parpadeo.
   ============================================================ */

const gsap = window.gsap;
const SCENES = new Map();

export function defineScene(name, build) {
  SCENES.set(name, build);
}

/* ------------------------------------------------------------------ */
/* Utilidades de DOM                                                    */
/* ------------------------------------------------------------------ */

export function el(tag, attrs = {}, html = '') {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.className = v;
    else if (k === 'style') n.setAttribute('style', v);
    else n.setAttribute(k, v);
  }
  if (html) n.innerHTML = html;
  return n;
}

export function svgEl(tag, attrs = {}) {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.setAttribute('class', v);
    else if (k === 'style') n.setAttribute('style', v);
    else n.setAttribute(k, v);
  }
  return n;
}

/**
 * Divide el texto en palabras envueltas en spans animables.
 * Conserva los elementos inline (em, strong...) y devuelve los
 * spans VIVOS del DOM (no referencias desacopladas).
 */
export function splitWords(node) {
  const walk = (parent) => {
    for (const child of Array.from(parent.childNodes)) {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        for (const chunk of child.textContent.split(/(\s+)/)) {
          if (!chunk) continue;
          if (!chunk.trim()) {
            frag.appendChild(document.createTextNode(chunk));
            continue;
          }
          const s = document.createElement('span');
          s.className = 'w';
          s.textContent = chunk;
          frag.appendChild(s);
        }
        parent.replaceChild(frag, child);
      } else if (child.nodeType === 1) {
        walk(child);
      }
    }
  };
  walk(node);
  return Array.from(node.querySelectorAll('.w'));
}

/** Cuenta un numero hacia arriba mientras el tween avanza. */
export function countUp(node, to, opts = {}) {
  const {
    from = 0,
    duration = 1.1,
    ease = 'power3.out',
    format = (v) => v.toFixed(2),
  } = opts;
  const o = { v: from };
  return gsap.to(o, {
    v: to,
    duration,
    ease,
    onUpdate: () => {
      node.textContent = format(o.v);
    },
    onComplete: () => {
      node.textContent = format(to);
    },
  });
}

/** Renderiza LaTeX con KaTeX dentro de un contenedor. */
export function tex(node, formula, displayMode = true) {
  window.katex.render(formula, node, {
    displayMode,
    throwOnError: false,
    strict: false,
    output: 'html',
  });
  return node;
}

/* ------------------------------------------------------------------ */
/* Contexto de episodio                                                 */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* Notacion cientifica en formato español (coma decimal, 10⁻¹¹)        */
/* ------------------------------------------------------------------ */

const SUPFIX = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };

/** 5.1515e-11 -> "5,15·10⁻¹¹" */
export function sci(v, dec = 2) {
  if (!isFinite(v)) return '—';
  if (v === 0) return '0';
  const neg = v < 0;
  const a = Math.abs(v);
  const e = Math.floor(Math.log10(a));
  const mant = a / Math.pow(10, e);
  const ex = (e < 0 ? '⁻' : '') + String(Math.abs(e)).split('').map((c) => SUPFIX[c]).join('');
  const num = mant.toFixed(dec).replace('.', ',');
  return `${neg ? '−' : ''}${num}·10${ex}`;
}

/** Potencia con superindice: pow(-11) -> "⁻¹¹" */
export function pow(n) {
  return String(n)
    .split('')
    .map((c) => (c === '-' ? '⁻' : SUPFIX[c] ?? c))
    .join('');
}

export class Episode {
  constructor(stage) {
    this.stage = stage;
    this.master = gsap.timeline({ paused: true });
    this.ambience = gsap.timeline({ paused: true });
    this.cursor = 0;
    this.layers = [];
    this.refs = {};
    this.frameCallbacks = [];
    this.ambienceDuration = 1;
    this.beats = [];
  }

  /**
   * Crea una capa a pantalla completa apilada sobre las anteriores.
   * Nace INVISIBLE: solo aparece cuando su escena entra en escena.
   * Sin esto, una escena posterior (con fondo opaco) taparia a todas
   * las anteriores antes de su turno.
   */
  layer(opts = {}) {
    const l = el('div', { class: 'layer' });
    if (opts.class) l.className += ' ' + opts.class;
    if (opts.z != null) l.style.zIndex = String(opts.z);
    l.style.opacity = '0';
    this.stage.appendChild(l);
    this.layers.push(l);
    return l;
  }

  /** Inserta una escena en el timeline maestro. */
  use(name, opts = {}) {
    const build = SCENES.get(name);
    if (!build) throw new Error('Escena no definida: ' + name);
    const at = opts.at != null ? opts.at : this.cursor;
    const before = this.layers.length;
    const res = build(this, opts);
    const tl = res && res.tl ? res.tl : res;
    if (tl && tl.duration) {
      // Revela las capas creadas por esta escena (fundido de entrada)
      for (let i = before; i < this.layers.length; i++) {
        tl.to(this.layers[i], { opacity: 1, duration: 0.42, ease: 'power2.out' }, 0);
      }
      this.master.add(tl, at);
      this.lastAt = at;
      this.lastDuration = tl.duration();
      /* Registro del beat: sirve para generar la narracion sincronizada
         (render/narr.mjs) sin duplicar el calendario en otro archivo. */
      this.beats.push({
        beat: name,
        at: this.lastAt,
        dur: this.lastDuration,
        narr: opts.narr ? String(opts.narr) : null,
      });
      if (!opts.persistent) {
        this.cursor = Math.max(this.cursor, at + tl.duration());
      }
    }
    return this;
  }

  /** Hueco temporal entre escenas. */
  gap(sec) {
    this.cursor += sec;
    return this;
  }

  /** Registra un callback que se ejecuta en cada cambio de tiempo. */
  onFrame(fn) {
    this.frameCallbacks.push(fn);
    return this;
  }

  /** Registra una animacion de ambiente continua y determinista. */
  ambient(tl) {
    this.ambience.add(tl);
    this.ambienceDuration = this.ambience.duration() || 1;
    return this;
  }
}

/* ------------------------------------------------------------------ */
/* API de render expuesta al arnes de captura                          */
/* ------------------------------------------------------------------ */

export function installSeekAPI(ep, ambience) {
  const dur = () => ep.master.duration();

  window.__duration = dur;

  window.__seek = (t) => {
    ep.master.pause();
    ep.master.time(Math.min(t, dur()));
    if (ambience) {
      const ad = ep.ambience.duration() || 1;
      ambience.time(t % ad);
    }
    document.getAnimations().forEach((a) => {
      try {
        a.pause();
        a.currentTime = t * 1000;
      } catch (e) {
        /* animacion no sincronizable: se ignora */
      }
    });
    for (const fn of ep.frameCallbacks) fn(t);
  };

  window.__play = () => {
    ep.master.play();
    if (ambience) ambience.play();
  };
  window.__pause = () => {
    ep.master.pause();
    if (ambience) ambience.pause();
  };
  window.__goto = (t) => window.__seek(t);
}

/* ------------------------------------------------------------------ */
/* Ambiente: movimiento continuo REPRODUCIBLE (depende del reloj maestro) */
/* ------------------------------------------------------------------ */

export function buildAmbience(ep) {
  const glow = document.querySelector('.bg__glow');
  const grid = document.querySelector('.bg__grid');
  const H = 10.5; // semicycle de ida y vuelta -> bucle cerrado y finito
  const tl = gsap.timeline({ defaults: { ease: 'sine.inOut' } });
  tl.to(glow, { x: 46, y: -34, scale: 1.06, duration: H }, 0);
  tl.to(glow, { x: 0, y: 0, scale: 1, duration: H }, H);
  tl.to(grid, { x: 26, y: 22, duration: H }, 0);
  tl.to(grid, { x: 0, y: 0, duration: H }, H);
  ep.ambient(tl);
  ep.ambientPeriod = tl.duration();
  return tl;
}

/* ------------------------------------------------------------------ */
/* Carga de fuentes (determinismo: sin FOUT en mitad de la animacion)  */
/* ------------------------------------------------------------------ */

export async function ensureFonts() {
  const specs = [
    '700 100px Outfit',
    '600 100px Outfit',
    '500 100px Space Grotesk',
    '400 100px Space Grotesk',
    '700 100px JetBrains Mono',
    '400 100px JetBrains Mono',
  ];
  await Promise.all(specs.map((s) => document.fonts.load(s).catch(() => {})));
  await document.fonts.ready;
}
