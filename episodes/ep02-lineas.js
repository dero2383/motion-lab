/* ============================================================
   EPISODIO 02 — Líneas de campo y superficies equipotenciales
   ------------------------------------------------------------
   Problema 2 del examen:
     a) Una masa M: representar el campo con líneas de campo y
        superficies equipotenciales, definiendo cada una.
     b) ¿Cómo varían las líneas si la masa se reduce a M/2?
     c) Líneas de campo de dos masas M y 2M en −50 m y +50 m.

   Las líneas del apartado c NO son decorativas: se trazan
   integrando el campo real de las dos masas (engine/scenes/fieldmap.js).
   El punto neutro está a 41,42 m de M:
     GM/x² = G·2M/(100−x)²  →  x = 100/(1+√2) = 41,42 m
   ============================================================ */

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
    title: 'Dibujar el <em>campo</em>',
    sub: 'Problema 2 · Líneas y equipotenciales',
    narr: 'Problema dos: dibujar el campo con líneas y superficies.',
  });

  /* ---------------------------------------------------------------- */
  /* 2. El enunciado                                                   */
  /* ---------------------------------------------------------------- */
  beat('hook', {
    question: 'Una masa M sola en el espacio. ¿Cómo se dibuja su <em>campo</em>?',
    answer: 'Con líneas de campo y superficies equipotenciales: dos lecturas del mismo campo.',
    narr: '¿Cómo se dibuja el campo de una masa M?',
  });

  /* ---------------------------------------------------------------- */
  /* 3. Las dos definiciones                                           */
  /* ---------------------------------------------------------------- */
  beat('steps', {
    kicker: 'Las dos definiciones',
    steps: [
      '<b>Línea de campo</b>: en cada punto marca la dirección de g.',
      '<b>Equipotencial</b>: todos sus puntos tienen el mismo potencial V.',
      'Se cortan en ángulo recto: g es perpendicular a la equipotencial.',
    ],
    narr: 'Dirección. Potencial.',
  });

  /* ---------------------------------------------------------------- */
  /* 4. Apartado a: una masa M                                          */
  /* ---------------------------------------------------------------- */
  beat('fieldLines', {
    kicker: 'Apartado a · Una masa M',
    massLabel: 'M',
    lines: 14,
    innerLines: 7,
    rings: [150, 248],
    note: 'Las líneas apuntan <b>hacia la masa</b> porque el campo atrae. Las equipotenciales son esferas concéntricas y <b>cortan a las líneas en ángulo recto</b>.',
    hold: 3.2,
    narr: 'Líneas hacia dentro. Equipotenciales concéntricas.',
  });

  /* ---------------------------------------------------------------- */
  /* 5. Apartado b: la masa se reduce a M/2                            */
  /* ---------------------------------------------------------------- */
  beat('fieldHalve', {
    kicker: 'Apartado b · Si la masa se reduce a M/2',
    note: 'La <b>geometría no cambia</b>: las líneas siguen siendo radiales. Lo que cambia es la <b>intensidad</b>: g′ = ½ g a la misma distancia. Por convenio (densidad ∝ intensidad) se dibujan la mitad de líneas.',
    narr: 'Si la masa se reduce a la mitad, el campo se reduce a la mitad en cada punto.',
  });

  /* ---------------------------------------------------------------- */
  /* 6. Apartado c: dos masas M y 2M                                   */
  /* ---------------------------------------------------------------- */
  beat('fieldDipole', {
    kicker: 'Apartado c · M y 2M a 100 m',
    note: 'Cada línea <b>apunta hacia la masa</b> que la atrae: por eso las flechas van hacia dentro. Alrededor de <b>2M</b> hay más líneas: el campo es más intenso. El punto donde se anulan queda <b>más cerca de la masa pequeña</b>.',
    hold: 3.0,
    narr: 'Con dos masas las líneas se curvan, y entre ellas aparece un punto donde el campo se anula.',
  });

  /* ---------------------------------------------------------------- */
  /* 7. Resumen                                                        */
  /* ---------------------------------------------------------------- */
  beat('recap', {
    kicker: 'Lo que pide el problema',
    rows: [
      { k: 'Línea de campo', v: 'dirección de g en cada punto', color: 'var(--a)' },
      { k: 'Equipotencial', v: 'todos los puntos con el mismo V', color: 'var(--f)' },
      { k: 'M → M/2', v: 'misma forma, g a la mitad', color: 'var(--res)' },
      { k: 'Dos masas', v: 'más líneas en la mayor; g = 0 cerca de la pequeña', color: 'var(--b)' },
    ],
    narr: 'Dirección, potencial, y qué cambia al mover la masa.',
  });

  /* ---------------------------------------------------------------- */
  /* 8. Cierre                                                         */
  /* ---------------------------------------------------------------- */
  beat('outro', {
    kicker: 'Continúa',
    title: 'Siguiente: <em>órbitas</em>',
    sub: 'Problema 3 · Sonda en Marte y chatarra en caída',
    badge: 'Interacción gravitatoria',
  });

  return t;
}
