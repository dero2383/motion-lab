/* ============================================================
   MOTION LAB — Escena de simulacion
   ------------------------------------------------------------
   La Luna cae: mismo punto de partida, dos velocidades
   iniciales distintas y dos finales distintos.
   La trayectoria radial y la orbita se calculan con la ley
   del inverso del cuadrado, no a ojo.
   ============================================================ */

import { el } from '../engine.js';

const gsap = window.gsap;

/**
 * Resuelve r(p) para una caida radial desde el reposo.
 * r = r0*cos^2(theta),  t = C*(theta + sin(2*theta)/2)
 * Se invierte por busqueda binaria (la funcion es monotona).
 */
function radialFall(r0, rEnd, p) {
  const GM = 1;
  const C = Math.sqrt((r0 * r0 * r0) / (2 * GM));
  const thMax = Math.acos(Math.sqrt(rEnd / r0));
  const tMax = C * (thMax + Math.sin(2 * thMax) / 2);
  const target = p * tMax;

  let lo = 0;
  let hi = thMax;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    const t = C * (mid + Math.sin(2 * mid) / 2);
    if (t < target) lo = mid;
    else hi = mid;
  }
  const th = (lo + hi) / 2;
  return r0 * Math.cos(th) * Math.cos(th);
}

export function moonFallScene(ep, opts = {}) {
  const layer = ep.layer({ class: 'concept-layer' });

  const wrap = el('div', { class: 'concept' });
  const head = el('div', { class: 'kicker' });
  head.innerHTML = `<span class="kicker__dot"></span>${opts.kicker || 'El mismo punto de partida'}`;

  const panel = el('div', { class: 'concept__panel' });

  const W = 900;
  const H = 520;
  const S = 2; // backing store

  const canvas = el('canvas', { class: 'sim__canvas' });
  canvas.width = W * S;
  canvas.height = H * S;
  canvas.style.width = '100%';
  canvas.style.aspectRatio = `${W} / ${H}`;
  panel.append(canvas);

  const ctx = canvas.getContext('2d');
  ctx.scale(S, S);

  /* --- Geometria --- */
  const CX = 450;
  const CY = 265;
  const R_EARTH = 46;
  const R_MOON = 230;
  const A0 = (-35 * Math.PI) / 180;
  const GM = 1;

  const colorFall = opts.colorFall || '#ff8a5b';
  const colorOrbit = opts.colorOrbit || '#4fc3f7';

  const P0 = [CX + R_MOON * Math.cos(A0), CY + R_MOON * Math.sin(A0)];
  const R_END = 52; // donde "impacta" la Luna

  /* Tiempo de caida y velocidad angular de la orbita (mismo reloj) */
  const C = Math.sqrt((R_MOON * R_MOON * R_MOON) / (2 * GM));
  const thMax = Math.acos(Math.sqrt(R_END / R_MOON));
  const T_FALL = C * (thMax + Math.sin(2 * thMax) / 2);
  const omega = Math.sqrt(GM / (R_MOON * R_MOON * R_MOON));

  wrap.append(head, panel);

  const note = el('p', { class: 'concept__note' });
  note.innerHTML = opts.note || '';
  if (opts.note) wrap.append(note);
  layer.append(wrap);

  /* --- Dibujo --- */
  function draw(pFall, pOrbit) {
    ctx.clearRect(0, 0, W, H);

    /* Fantasma de la orbita completa */
    ctx.save();
    ctx.strokeStyle = 'rgba(79,195,247,.22)';
    ctx.setLineDash([7, 9]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(CX, CY, R_MOON, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    /* Trayectoria radial (caida) */
    ctx.save();
    ctx.strokeStyle = 'rgba(255,138,91,.35)';
    ctx.setLineDash([7, 9]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(P0[0], P0[1]);
    ctx.lineTo(CX, CY);
    ctx.stroke();
    ctx.restore();

    /* Tierra */
    const grd = ctx.createRadialGradient(CX, CY, R_EARTH * 0.4, CX, CY, R_EARTH * 2.4);
    grd.addColorStop(0, 'rgba(79,195,247,.28)');
    grd.addColorStop(1, 'rgba(79,195,247,0)');
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(CX, CY, R_EARTH * 2.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1b3a52';
    ctx.beginPath();
    ctx.arc(CX, CY, R_EARTH, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4fc3f7';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,.72)';
    ctx.font = '600 20px Outfit';
    ctx.textAlign = 'center';
    ctx.fillText('Tierra', CX, CY + R_EARTH + 30);

    /* Luna que cae (solo si su animacion ya empezo) */
    if (pFall >= 0) {
      const r = radialFall(R_MOON, R_END, pFall);
      const x = CX + r * Math.cos(A0);
      const y = CY + r * Math.sin(A0);
      ctx.fillStyle = colorFall;
      ctx.beginPath();
      ctx.arc(x, y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.55)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      if (pFall > 0.04) {
        ctx.fillStyle = colorFall;
        ctx.font = '600 20px Outfit';
        ctx.textAlign = 'left';
        ctx.fillText('sin velocidad lateral', x + 22, y - 16);
      }
    }

    /* Luna en orbita */
    if (pOrbit >= 0) {
      const ang = A0 + omega * T_FALL * pOrbit;
      const x = CX + R_MOON * Math.cos(ang);
      const y = CY + R_MOON * Math.sin(ang);
      ctx.fillStyle = colorOrbit;
      ctx.beginPath();
      ctx.arc(x, y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.55)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      if (pOrbit > 0.04) {
        ctx.fillStyle = colorOrbit;
        ctx.font = '600 20px Outfit';
        ctx.textAlign = 'right';
        ctx.fillText('con la velocidad lateral justa', x - 22, y - 16);
      }
    }
  }

  draw(-1, -1);

  /* --- Timeline --- */
  const tl = gsap.timeline();
  tl.from(head, { opacity: 0, x: -20, duration: 0.6, ease: 'expo.out' }, 0);
  tl.from(panel, { opacity: 0, y: 30, duration: 0.8, ease: 'expo.out' }, 0.12);

  const fallState = { p: -1 };
  const orbitState = { p: -1 };

  tl.to(
    fallState,
    {
      p: 1,
      duration: 3.2,
      ease: 'none',
      onUpdate: () => draw(fallState.p, orbitState.p),
    },
    0.5
  );
  tl.to(
    orbitState,
    {
      p: 1,
      duration: 3.2,
      ease: 'none',
      onUpdate: () => draw(fallState.p, orbitState.p),
    },
    4.4
  );
  if (opts.note) tl.from(note, { opacity: 0, y: 14, duration: 0.55, ease: 'expo.out' }, 8.0);

  tl.to(layer, { opacity: 0, duration: 0.45, ease: 'power2.inOut' }, (tl.duration() || 0) + (opts.hold ?? 2.4));

  return { tl };
}

export const scenes = {
  moonFall: moonFallScene,
};
