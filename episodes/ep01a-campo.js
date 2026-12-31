/* ============================================================
   EPISODIO 01a — El campo gravitatorio en el punto P
   ------------------------------------------------------------
   Problema 1 (a) del examen:
     "Un cuerpo A de masa m1 = 1,25 kg y otro B de masa m2 = 850 g
      se encuentran en los puntos (-3,5) y (2,-2) respectivamente.
      Calcula el vector intensidad de campo gravitatorio creado por
      el cuerpo A y el cuerpo B en el punto (0,-4)."
   Todos los valores numericos estan verificados con Python.
   ============================================================ */

const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
const pow = (n) => String(n).split('').map((c) => SUP[c] ?? c).join('');

/* --- Constantes fisicas del enunciado --- */
const G = 6.67e-11;
const mA = 1.25;
const mB = 0.85;
const A = [-3, 5];
const B = [2, -2];
const P = [0, -4];

/* --- Resultados verificados --- */
const rA = Math.sqrt(90); // 9,4868 m
const rB = Math.sqrt(8); // 2,8284 m
const gA = (G * mA) / 90; // 9,2639e-13 N/kg
const gB = (G * mB) / 8; // 7,0869e-12 N/kg
const gPmag = 7.5468e-12; // N/kg

/* Direcciones de los vectores de campo en el punto P (y hacia abajo en pantalla) */
const uA = [0.31624, 0.94868];
const uB = [-0.70711, 0.70711];
const uP = [-0.62521, 0.78049];

export function build(ep) {
  let t = 0;

  /**
   * Inserta una escena y avanza el reloj.
   * Encadena con SOLAPE: cada escena entra 0,35 s antes de que termine
   * la anterior, de modo que el fundido de salida se cruza con la
   * entrada de la siguiente y no hay micro-cortes en negro.
   */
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
    title: 'El campo <em>gravitatorio</em> en un punto',
    sub: 'Problema 1 · Apartado a',
  
    narr:
      'Apartado a: el campo gravitatorio en un punto.',
  });

  /* ---------------------------------------------------------------- */
  /* 2. La base: ley de Newton y que significa cada simbolo           */
  /* ---------------------------------------------------------------- */
  beat('formula', {
    kicker: 'Antes de empezar: la ley de Newton',
    tex: 'F = G\\,\\dfrac{m_1\\,m_2}{r^2}',
    keys: [
      {
        sym: 'G',
        text: 'Constante de gravitación universal',
        value: `${G.toString().replace('e-11', '')}·10${pow(-11)} N·m²·kg⁻²`,
      },
      { sym: 'm₁ m₂', text: 'Las dos masas que se atraen', value: 'kg' },
      { sym: 'r', text: 'Distancia entre los centros', value: 'm' },
    ],
  
    narr:
      'Todo sale de la ley de Newton. Ojo a la r cuadrado.',
  });

  /* ---------------------------------------------------------------- */
  /* 3. Datos del enunciado                                            */
  /* ---------------------------------------------------------------- */
  beat('dataset', {
    kicker: 'Datos del enunciado',
    rows: [
      {
        name: 'A',
        color: 'var(--a)',
        pairs: [
          ['Posición', '(−3, 5) m'],
          ['Masa', '1,25 kg'],
        ],
      },
      {
        name: 'B',
        color: 'var(--b)',
        pairs: [
          ['Posición', '(2, −2) m'],
          ['Masa', '850 g'],
        ],
      },
      {
        name: 'P',
        color: 'var(--res)',
        pairs: [
          ['Punto', '(0, −4) m'],
          ['Buscamos', 'el campo aquí'],
        ],
      },
    ],
  
    narr:
      'Dos masas, A y B, y el punto P donde queremos medir.',
  });

  /* ---------------------------------------------------------------- */
  /* 4. El plano de coordenadas (persistente durante todo el capitulo) */
  /* ---------------------------------------------------------------- */
  ep.use(
    'plane',
    {
      at: t,
      persistent: true,
      center: { x: 540, y: 950 },
      unit: 92,
      range: { xmin: -4.6, xmax: 4.2, ymin: -5.4, ymax: 6.2 },
      points: [
        { id: 'A', name: 'A', pos: A, color: 'var(--a)', sub: '1,25 kg', radius: 16 },
        { id: 'B', name: 'B', pos: B, color: 'var(--b)', sub: '850 g', radius: 16 },
        { id: 'P', name: 'P', pos: P, color: 'var(--res)', sub: '(0, −4)', radius: 13 },
      ],
      narr: 'Lo primero: la distancia de cada masa hasta P.',
    }
  );
  t = ep.lastAt + ep.lastDuration + 0.9; // un respiro para ver el plano

  /* ---------------------------------------------------------------- */
  /* 5. El vector r_A : de A hasta P                                   */
  /* ---------------------------------------------------------------- */
  beat('vector', {
    from: A,
    to: P,
    color: 'var(--a)',
    dashed: true,
    width: 3,
    label: 'r_A',
    labelAt: [326, 929], // pixeles: perpendicular al vector, sobre el plano
    anchor: 'middle',
  
    narr:
      'La distancia de A a P.',
  });

  /* ---------------------------------------------------------------- */
  /* 6. Calculo del campo creado por A                                 */
  /* ---------------------------------------------------------------- */
  beat('calc', {
    position: 'bottom',
    kicker: 'Campo que crea A en el punto P',
    lines: [
      { text: 'r_A = √[(0 + 3)² + (−4 − 5)²] = √90 = 9,49 m' },
      { text: `g_A = G·m_A / r_A² = 6,67·10${pow(-11)} · 1,25 / 90` },
      { text: `g_A = 9,26·10${pow(-13)} N·kg⁻¹`, hi: true },
    ],
  
    narr:
      'Pitágoras da la distancia; la ley de Newton, el campo de A.',
  });

  /* ---------------------------------------------------------------- */
  /* 7. El vector r_B : de B hasta P                                   */
  /* ---------------------------------------------------------------- */
  beat('vector', {
    from: B,
    to: P,
    color: 'var(--b)',
    dashed: true,
    width: 3,
    label: 'r_B',
    labelAt: [689, 1283],
    anchor: 'middle',
  
    narr:
      'Ahora el de B, mucho más cerca.',
  });

  /* ---------------------------------------------------------------- */
  /* 8. Calculo del campo creado por B                                 */
  /* ---------------------------------------------------------------- */
  beat('calc', {
    position: 'bottom',
    kicker: 'Campo que crea B en el punto P',
    lines: [
      { text: 'r_B = √[(0 − 2)² + (−4 + 2)²] = √8 = 2,83 m' },
      { text: `g_B = G·m_B / r_B² = 6,67·10${pow(-11)} · 0,85 / 8` },
      { text: `g_B = 7,09·10${pow(-12)} N·kg⁻¹`, hi: true },
    ],
  
    narr:
      'Raíz de ocho. Su campo pesa mucho más porque está cerca.',
  });

  /* ---------------------------------------------------------------- */
  /* 9. El campo en P: suma vectorial a escala real de magnitudes      */
  /* ---------------------------------------------------------------- */
  beat('fieldPanel', {
    kicker: 'El campo total en P es la suma de los dos',
    ref: 250,
    a: {
      ux: uA[0],
      uy: uA[1],
      mag: gA,
      color: 'var(--a)',
      label: 'gA',
      text: `9,26·10${pow(-13)} N·kg⁻¹`,
    },
    b: {
      ux: uB[0],
      uy: uB[1],
      mag: gB,
      color: 'var(--b)',
      label: 'gB',
      text: `7,09·10${pow(-12)} N·kg⁻¹`,
    },
    sum: {
      ux: uP[0],
      uy: uP[1],
      mag: gPmag,
      color: 'var(--res)',
      label: 'gP',
      text: `7,55·10${pow(-12)} N·kg⁻¹`,
    },
    note:
      'B está 3,35 veces más cerca de P que A. Su campo es 7,65 veces mayor, así que el resultado es prácticamente el de B.',
  
    narr:
      'Se suman como vectores. Y como B está mucho más cerca, el resultado casi lo marca B.',
  });

  /* ---------------------------------------------------------------- */
  /* 10. Resultado en componentes                                      */
  /* ---------------------------------------------------------------- */
  beat('resultCard', {
    label: 'Vector intensidad de campo en P',
    value: `(−4,72·10${pow(-12)}, &nbsp;−5,89·10${pow(-12)}) N·kg⁻¹`,
    sub: `|g_P| = 7,55·10${pow(-12)} N·kg⁻¹ &nbsp;·&nbsp; apunta 51,3° por debajo del eje X`,
  
    narr:
      'Apunta cincuenta y uno grados por debajo del eje equis.',
  });

  /* ---------------------------------------------------------------- */
  /* 11. Recap                                                         */
  /* ---------------------------------------------------------------- */
  beat('recap', {
    kicker: 'Lo que hay que saber',
    rows: [
      { k: 'El campo se suma, no se resta', v: 'g_P = g_A + g_B', color: 'var(--a)' },
      { k: 'La distancia manda', v: 'r_B = 2,83 m → g_B = 7,65 × g_A', color: 'var(--b)' },
      {
        k: 'Resultado',
        v: `g_P = (−4,72, −5,89)·10${pow(-12)} N·kg⁻¹`,
        color: 'var(--res)',
      },
    ],
  
    narr:
      'El campo se suma como vectores. La distancia manda.',
  });

  /* ---------------------------------------------------------------- */
  /* 12. Cierre                                                        */
  /* ---------------------------------------------------------------- */
  beat('outro', {
    kicker: 'Apartado b',
    title: 'La fuerza gravitatoria entre A y B',
    sub: 'Misma ley de Newton, otro destino: ahora la fuerza que se ejerce entre los dos cuerpos.',
    badge: 'Física · 2º Bachillerato',
  });
}
