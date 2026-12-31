/* ============================================================
   EPISODIO 01b — La fuerza gravitatoria que ejerce A sobre B
   ------------------------------------------------------------
   Enunciado (apartado b):
     "La fuerza gravitatoria que ejerce el cuerpo A sobre el B."
   Datos: mA = 1,25 kg en (-3,5) ; mB = 850 g en (2,-2) ; G = 6,67e-11

   Valores verificados con verify_ep01bc.py:
     r_AB   = sqrt(74)            = 8,6023 m
     |F_AB| = G*mA*mB/r_AB^2      = 9,5769e-13 N
     u(A->B)= (5,-7)/sqrt(74)     = (0,58124, -0,81373)
     F_AB   = (5,5664e-13, -7,7930e-13) N   (angulo -54,46 grados)
     Comprobacion: g_A(B) = G*mA/r_AB^2 = 1,1268e-12 N/kg
                    F = mB * g_A(B)  = 0,85 * 1,1268e-12 = 9,58e-13 N
   ============================================================ */

const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
const pow = (n) => String(n).split('').map((c) => SUP[c] ?? c).join('');

const G = 6.67e-11;
const mA = 1.25;
const mB = 0.85;
const A = [-3, 5];
const B = [2, -2];

const rAB = Math.sqrt(74); // 8,6023 m
const F = (G * mA * mB) / 74; // 9,5769e-13 N
const ux = 5 / rAB; // 0,58124
const uy = -7 / rAB; // -0,81373
const Fx = F * ux; // 5,5664e-13
const Fy = F * uy; // -7,7930e-13
const gAenB = (G * mA) / 74; // 1,1268e-12 N/kg

export function build(ep) {
  let t = 0;

  const OVERLAP = 0.35;
  const beat = (name, opts = {}) => {
    ep.use(name, { ...opts, at: t });
    t = ep.lastAt + ep.lastDuration - OVERLAP;
    return t;
  };

  /* ---------------------------------------------------------------- */
  /* 1. Portada                                                        */
  /* ---------------------------------------------------------------- */
  beat('title', {
    kicker: 'Física · 2º Bachillerato',
    title: 'La fuerza <em>gravitatoria</em> entre A y B',
    sub: 'Problema 1 · Apartado b',
  
    narr:
      'Apartado b: la fuerza gravitatoria entre los dos cuerpos.',
  });

  /* ---------------------------------------------------------------- */
  /* 2. Que cambia respecto al apartado a                              */
  /* ---------------------------------------------------------------- */
  beat('hook', {
    question:
      'En el apartado <em>a</em> el campo se medía en un punto. <em>Ahora</em> va de un cuerpo al otro.',
    answer: 'Misma ley de Newton. Cambia el punto donde se aplica y qué se pide.',
  
    narr:
      'Antes el campo; ahora la fuerza entre los dos cuerpos.',
  });

  /* ---------------------------------------------------------------- */
  /* 3. La formula                                                     */
  /* ---------------------------------------------------------------- */
  beat('formula', {
    kicker: 'La ley de Newton',
    tex: 'F = G\\,\\dfrac{m_A\\,m_B}{r_{AB}^{2}}',
    keys: [
      {
        sym: 'G',
        text: 'Constante de gravitación universal',
        value: `6,67·10${pow(-11)} N·m²·kg⁻²`,
      },
      { sym: 'm_A m_B', text: 'Las dos masas que se atraen', value: 'kg' },
      { sym: 'r_AB', text: 'Distancia entre A y B', value: 'm' },
    ],
  
    narr:
      'La misma ley de Newton, pero con la distancia entre los dos cuerpos.',
  });

  /* ---------------------------------------------------------------- */
  /* 4. Los datos                                                      */
  /* ---------------------------------------------------------------- */
  beat('dataset', {
    kicker: 'Datos del enunciado',
    rows: [
      { name: 'A', color: 'var(--a)', pairs: [['Posición', '(−3, 5) m'], ['Masa', '1,25 kg']] },
      { name: 'B', color: 'var(--b)', pairs: [['Posición', '(2, −2) m'], ['Masa', '850 g']] },
    ],
  
    narr:
      'Los datos no cambian: las mismas masas y las mismas posiciones.',
  });

  /* ---------------------------------------------------------------- */
  /* 5. El plano (persistente)                                          */
  /* ---------------------------------------------------------------- */
  ep.use('plane', {
    at: t,
    persistent: true,
    center: { x: 540, y: 950 },
    unit: 92,
    range: { xmin: -4.6, xmax: 4.2, ymin: -5.4, ymax: 6.2 },
    points: [
      { id: 'A', name: 'A', pos: A, color: 'var(--a)', sub: '1,25 kg', radius: 16 },
      { id: 'B', name: 'B', pos: B, color: 'var(--b)', sub: '850 g', radius: 16 },
    ],
  
    narr:
      'Ahora unimos A con B: ese es el vector r entre los dos.',
  });
  t = ep.lastAt + ep.lastDuration + 0.9;

  /* ---------------------------------------------------------------- */
  /* 6. El vector r_AB : de A hasta B                                  */
  /* ---------------------------------------------------------------- */
  beat('vector', {
    from: A,
    to: B,
    color: 'var(--f)',
    dashed: true,
    width: 3,
    label: 'r_AB',
    labelAt: [416, 624],
    anchor: 'middle',
  
    narr:
      'De A hacia B.',
  });

  /* ---------------------------------------------------------------- */
  /* 7. Distancia entre A y B                                          */
  /* ---------------------------------------------------------------- */
  beat('calc', {
    position: 'bottom',
    kicker: 'Primero, la distancia entre A y B',
    lines: [
      { text: 'r_AB = √[(2 + 3)² + (−2 − 5)²]' },
      { text: 'r_AB = √(25 + 49) = √74' },
      { text: 'r_AB = 8,60 m', hi: true },
    ],
  
    narr:
      'Pitágoras entre los dos puntos: raíz de setenta y cuatro.',
  });

  /* ---------------------------------------------------------------- */
  /* 8. Modulo de la fuerza                                            */
  /* ---------------------------------------------------------------- */
  beat('calc', {
    position: 'bottom',
    kicker: 'Módulo de la fuerza',
    lines: [
      { text: 'F = G·m_A·m_B / r_AB²' },
      { text: `F = 6,67·10${pow(-11)} · 1,25 · 0,85 / 74` },
      { text: `F = 9,58·10${pow(-13)} N`, hi: true },
    ],
  
    narr:
      'Con esa distancia, la fuerza sale nueve coma cinco ocho por diez a la menos trece.',
  });

  /* ---------------------------------------------------------------- */
  /* 9. Direccion y componentes                                        */
  /* ---------------------------------------------------------------- */
  beat('calc', {
    position: 'bottom',
    kicker: 'Dirección: de A hacia B',
    lines: [
      { text: 'û = (B − A)/r_AB = (5, −7)/8,60' },
      { text: 'F_AB = F·û' },
      { text: `F_AB = (5,57·10${pow(-13)}, −7,79·10${pow(-13)}) N`, hi: true },
    ],
  
    narr:
      'La dirección es la de A hacia B; las componentes, esa dirección por el módulo.',
  });

  /* ---------------------------------------------------------------- */
  /* 10. Tercera ley: el par de fuerzas                                */
  /* ---------------------------------------------------------------- */
  beat('forcePair', {
    from: A,
    to: B,
    colorA: 'var(--b)',
    colorB: 'var(--a)',
    labelA: 'F(A→B)',
    labelB: 'F(B→A)',
    offset: 0.62,
    title: 'Acción y reacción',
    body:
      'La fuerza que A hace sobre B es <b>exactamente igual</b> y opuesta a la que B hace sobre A. ' +
      'No se anulan: actúan sobre <b>cuerpos distintos</b>.',
    y: 1480,
  
    narr:
      'Tercera ley: misma fuerza, sentido contrario. No se anulan.',
  });

  /* ---------------------------------------------------------------- */
  /* 11. Comprobacion: la fuerza es el campo por la masa              */
  /* ---------------------------------------------------------------- */
  beat('calc', {
    position: 'bottom',
    kicker: 'Comprobación: fuerza = campo × masa que lo siente',
    lines: [
      { text: `g_A(B) = G·m_A / r_AB² = 1,13·10${pow(-12)} N·kg⁻¹` },
      { text: `F = m_B · g_A(B) = 0,85 · 1,13·10${pow(-12)}` },
      { text: `F = 9,58·10${pow(-13)} N`, hi: true },
    ],
  
    narr:
      'Comprobación: si multiplicas la masa de B por el campo de A, sale lo mismo.',
  });

  /* ---------------------------------------------------------------- */
  /* 12. Resultado                                                     */
  /* ---------------------------------------------------------------- */
  beat('resultCard', {
    label: 'Fuerza que A ejerce sobre B',
    value: `(5,57·10${pow(-13)}, &nbsp;−7,79·10${pow(-13)}) N`,
    sub: `|F| = 9,58·10${pow(-13)} N &nbsp;·&nbsp; 54,5° por debajo del eje X`,
  
    narr:
      'Cincuenta y cuatro grados y medio por debajo del eje equis.',
  });

  /* ---------------------------------------------------------------- */
  /* 13. Recap                                                         */
  /* ---------------------------------------------------------------- */
  beat('recap', {
    kicker: 'Lo que hay que saber',
    rows: [
      { k: 'La distancia es al cuadrado', v: 'r_AB = 8,60 m → r² = 74', color: 'var(--f)' },
      { k: 'Fuerza = campo × masa', v: 'F = m_B · g_A(B)', color: 'var(--a)' },
      { k: 'Resultado', v: `F_AB = (5,57, −7,79)·10${pow(-13)} N`, color: 'var(--res)' },
    ],
  
    narr:
      'Distancia al cuadrado, fuerza igual a campo por masa, y el resultado.',
  });

  /* ---------------------------------------------------------------- */
  /* 14. Cierre                                                        */
  /* ---------------------------------------------------------------- */
  beat('outro', {
    kicker: 'Apartado c',
    title: 'El trabajo del campo gravitatorio',
    sub: 'Qué trabajo hay que hacer para traer una masa de 1,5 kg desde el infinito hasta el origen.',
    badge: 'Física · 2º Bachillerato',
  });
}
