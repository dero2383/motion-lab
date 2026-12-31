/* ============================================================
   EPISODIO 01-fundamentos — Qué es un campo gravitatorio
   ------------------------------------------------------------
   Episodio base de la serie: las tres ideas que hacen posible
   entender el problema 1 (fuerza, campo, ley del inverso del
   cuadrado) y por que la Luna no se cae.

   Sin numeros del enunciado: aqui se explica el POR QUE.
   ============================================================ */

const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
const pow = (n) => String(n).split('').map((c) => SUP[c] ?? c).join('');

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
    title: 'Qué es un <em>campo</em> gravitatorio',
    sub: 'Las tres ideas que hacen el problema 1',
    narr:
      'Antes del examen, tres ideas que hay que tener claras.',
  });

  /* ---------------------------------------------------------------- */
  /* 2. La definicion                                                  */
  /* ---------------------------------------------------------------- */
  beat('hook', {
    question:
      'El campo no se ve ni se toca. Pero si colocas una masa de prueba en un punto, sabes <em>exactamente</em> qué fuerza va a sentir.',
    answer: 'Eso es un campo gravitatorio: la fuerza que siente una masa de prueba en cada punto.',
    narr: 'El campo no se ve, pero decide qué fuerza siente una masa.',
  });

  /* ---------------------------------------------------------------- */
  /* 3. Las tres ideas                                                 */
  /* ---------------------------------------------------------------- */
  beat('steps', {
    kicker: 'Tres ideas que lo explican todo',
    steps: [
      'Dos masas se <b>atraen</b>. La fuerza depende de las dos masas y de la distancia entre sus centros.',
      'La fuerza se debilita con el <b>cuadrado</b> de la distancia. Duplicar la distancia la divide entre cuatro.',
      'El campo es la fuerza que siente una masa de 1 kg: <b>g = F/m</b>. Da igual qué masa de prueba pongas.',
    ],
    narr: 'Tres ideas: atracción, cuadrado de la distancia y campo.',
  });

  /* ---------------------------------------------------------------- */
  /* 4. La ley de Newton                                                */
  /* ---------------------------------------------------------------- */
  beat('formula', {
    kicker: 'La ley de Newton',
    tex: 'F = G\\,\\dfrac{m_1\\,m_2}{r^2}',
    keys: [
      {
        sym: 'G',
        text: 'Constante de gravitación universal',
        value: `6,67·10${pow(-11)} N·m²·kg⁻²`,
      },
      { sym: 'm₁ m₂', text: 'Las dos masas que se atraen', value: 'kg' },
      { sym: 'r', text: 'Distancia entre los centros', value: 'm' },
    ],
    narr: 'Es la ley de Newton: la G es una constante universal.',
  });

  /* ---------------------------------------------------------------- */
  /* 5. El inverso del cuadrado, a escala real                         */
  /* ---------------------------------------------------------------- */
  beat('inverseSquare', {
    kicker: 'La ley del inverso del cuadrado',
    color: 'var(--a)',
    colorA: 'var(--a)',
    colorB: 'var(--b)',
    massLabel: 'M',
    point1: 'm de prueba',
    point2: 'm de prueba',
    label1: 'g',
    label2: 'g',
    rows: [
      { key: 'r', color: 'var(--a)', val: 'g = G·M/r²' },
      { key: '2r', color: 'var(--b)', val: 'g = G·M/(2r)² = g/4' },
    ],
    note: 'Las flechas están a <b>escala real</b>: la de lejos es cuatro veces más corta. Duplicar la distancia <b>divide el campo entre cuatro</b>.',
    narr:
      'Si doblas la distancia, el campo no se divide entre dos: entre cuatro.',
  });

  /* ---------------------------------------------------------------- */
  /* 6. La formula del campo                                            */
  /* ---------------------------------------------------------------- */
  beat('calc', {
    position: 'center',
    kicker: 'El campo: la fuerza por unidad de masa',
    lines: [
      { text: 'g = F/m = G·M/r²' },
      { text: 'g(r) = G·M/r²' },
      { text: 'g(2r) = G·M/(2r)² = ¼·g(r)', hi: true },
    ],
    narr: 'El campo es la fuerza por unidad de masa: G M entre r cuadrado.',
  });

  /* ---------------------------------------------------------------- */
  /* 7. Como se dibuja un campo                                        */
  /* ---------------------------------------------------------------- */
  beat('fieldLines', {
    kicker: 'Cómo se dibuja un campo',
    color: 'var(--a)',
    massLabel: 'M',
    ringLabel: 'equipotencial',
    lines: 14,
    innerLines: 7,
    note:
      'Las <b>líneas de campo</b> van de fuera hacia dentro (el campo atrae). Donde se juntan más líneas, el campo es <b>más fuerte</b>. Las <b>equipotenciales</b> son el conjunto de puntos con el mismo potencial.',
    narr:
      'Las líneas apuntan hacia dentro porque el campo atrae. Más juntas, más campo.',
  });

  /* ---------------------------------------------------------------- */
  /* 8. La Luna no se cae                                              */
  /* ---------------------------------------------------------------- */
  beat('moonFall', {
    kicker: 'La Luna no se cae',
    note:
      'Sin velocidad lateral, la Luna cae de cabeza contra la Tierra. Con la velocidad <b>justa</b>, cae sin tocarla: eso es una <b>órbita</b>.',
    narr:
      'Si la Luna se parase, caería en línea recta. Pero lleva velocidad lateral: mientras cae, la Tierra se curva debajo. Cae y no llega nunca. Eso es una órbita.',
  });

  /* ---------------------------------------------------------------- */
  /* 9. Recap                                                          */
  /* ---------------------------------------------------------------- */
  beat('recap', {
    kicker: 'Lo que hay que saber',
    rows: [
      { k: 'La fuerza de Newton', v: 'F = G·m₁·m₂/r²', color: 'var(--acc)' },
      { k: 'El campo es la fuerza por unidad de masa', v: 'g = F/m = G·M/r²', color: 'var(--a)' },
      { k: 'La regla del cuadrado', v: 'duplicar r → dividir g entre 4', color: 'var(--res)' },
    ],
    narr: 'Fuerza de Newton, campo por unidad de masa y la regla del cuadrado.',
  });

  /* ---------------------------------------------------------------- */
  /* 10. Cierre                                                        */
  /* ---------------------------------------------------------------- */
  beat('outro', {
    kicker: 'Problema 1',
    title: 'El campo gravitatorio en un punto',
    sub: 'Dos masas, un punto y una suma de vectores. El apartado a del examen.',
    badge: 'Física · 2º Bachillerato',
  });
}
