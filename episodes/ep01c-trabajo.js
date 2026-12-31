/* ============================================================
   EPISODIO 01c — El trabajo para trasladar 1,5 kg desde el
                  infinito hasta el origen (0,0)
   ------------------------------------------------------------
   Enunciado (apartado c):
     "El trabajo necesario para trasladar una masa de 1,5 kg desde
      el infinito hasta el punto (0,0). Analiza el signo del
      resultado obtenido."

   Valores verificados con verify_ep01bc.py:
     r_A(O) = sqrt(34) = 5,8310 m
     r_B(O) = sqrt(8)  = 2,8284 m
     U(O)   = -G*m0*(mA/rA + mB/rB) = -5,1515e-11 J
     W_campo  (infinito -> O) = +5,1515e-11 J
     W_externo (infinito -> O) = -5,1515e-11 J
   ============================================================ */

const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
const pow = (n) => String(n).split('').map((c) => SUP[c] ?? c).join('');

const G = 6.67e-11;
const mA = 1.25;
const mB = 0.85;
const m0 = 1.5;
const A = [-3, 5];
const B = [2, -2];
const O = [0, 0];

const rAO = Math.sqrt(34); // 5,8310 m
const rBO = Math.sqrt(8); // 2,8284 m
const UO = -G * m0 * (mA / rAO + mB / rBO); // -5,1515e-11 J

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
    title: 'El <em>trabajo</em> del campo gravitatorio',
    sub: 'Problema 1 · Apartado c',
  
    narr:
      'Apartado c: el trabajo para traer una masa desde el infinito.',
  });

  /* ---------------------------------------------------------------- */
  /* 2. La pregunta                                                    */
  /* ---------------------------------------------------------------- */
  beat('hook', {
    question: 'Traer una masa de 1,5 kg desde el <em>infinito</em> hasta el origen. ¿Con qué trabajo?',
    answer: 'El campo gravitatorio es conservativo: el trabajo se obtiene de la energía potencial.',
  
    narr:
      'Del infinito al origen. ¿Cuánto trabajo cuesta?',
  });

  /* ---------------------------------------------------------------- */
  /* 3. La formula                                                     */
  /* ---------------------------------------------------------------- */
  beat('formula', {
    kicker: 'Trabajo y energía potencial',
    tex: 'W = -\\,\\Delta U',
    keys: [
      {
        sym: 'W',
        text: 'Trabajo que hace el campo = lo que baja la energía potencial',
        value: 'J',
      },
      { sym: 'U', text: 'Energía potencial de la masa que se traslada', value: 'J' },
      { sym: '∞', text: 'En el infinito la energía potencial vale cero', value: '0 J' },
    ],
  
    narr:
      'El campo es conservativo: el trabajo es menos la variación de energía potencial.',
  });

  /* ---------------------------------------------------------------- */
  /* 4. Los datos                                                      */
  /* ---------------------------------------------------------------- */
  beat('dataset', {
    kicker: 'Datos del enunciado',
    rows: [
      { name: 'A', color: 'var(--a)', pairs: [['Posición', '(−3, 5) m'], ['Masa', '1,25 kg']] },
      { name: 'B', color: 'var(--b)', pairs: [['Posición', '(2, −2) m'], ['Masa', '850 g']] },
      { name: 'O', color: 'var(--res)', pairs: [['Punto', '(0, 0) m'], ['Destino', 'el origen']] },
      { name: 'm₀', color: 'var(--ink)', pairs: [['Masa que se traslada', '1,5 kg']] },
    ],
  
    narr:
      'Los mismos datos, más la masa que se mueve: un kilo y medio.',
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
      'Ahora importan las distancias de cada cuerpo al origen.',
  });
  t = ep.lastAt + ep.lastDuration + 0.9;

  /* ---------------------------------------------------------------- */
  /* 6. Las dos distancias hasta el origen                             */
  /* ---------------------------------------------------------------- */
  beat('vector', {
    from: A,
    to: O,
    color: 'var(--a)',
    dashed: true,
    width: 3,
    label: 'r_A(O)',
    labelAt: [340, 757],
    anchor: 'middle',
  
    narr:
      'De A al origen.',
  });

  beat('vector', {
    from: B,
    to: O,
    color: 'var(--b)',
    dashed: true,
    width: 3,
    label: 'r_B(O)',
    labelAt: [590, 1084],
    anchor: 'middle',
  
    narr:
      'Y de B al origen.',
  });

  /* ---------------------------------------------------------------- */
  /* 7. Las distancias                                                 */
  /* ---------------------------------------------------------------- */
  beat('calc', {
    position: 'bottom',
    kicker: 'Distancia de cada cuerpo al origen',
    lines: [
      { text: 'r_A(O) = √(3² + 5²) = √34 = 5,83 m' },
      { text: 'r_B(O) = √(2² + 2²) = √8 = 2,83 m' },
    ],
  
    narr:
      'Pitágoras otra vez: raíz de treinta y cuatro y raíz de ocho.',
  });

  /* ---------------------------------------------------------------- */
  /* 8. La caida desde el infinito                                      */
  /* ---------------------------------------------------------------- */
  beat('fall', {
    target: O,
    dir: [-0.7071, -0.7071],
    far: 7,
    G,
    mass: m0,
    sources: [
      { pos: A, mass: mA },
      { pos: B, mass: mB },
    ],
    label: 'm₀ = 1,5 kg',
    head: 'Masa de 1,5 kg · desde el infinito',
    targetLabel: 'O (0, 0)',
    duration: 3.8,
  
    narr:
      'La masa cae desde el infinito. La energía potencial baja hasta menos cinco coma quince.',
  });

  /* ---------------------------------------------------------------- */
  /* 9. La energia potencial                                            */
  /* ---------------------------------------------------------------- */
  beat('calc', {
    position: 'bottom',
    kicker: 'Energía potencial en el origen',
    lines: [
      { text: 'U(O) = −G·m₀·(m_A/r_A + m_B/r_B)' },
      { text: `U(O) = −6,67·10${pow(-11)} · 1,5 · (1,25/5,83 + 0,85/2,83)` },
      { text: `U(O) = −5,15·10${pow(-11)} J`, hi: true },
    ],
  
    narr:
      'Sumamos las dos contribuciones: la de A y la de B.',
  });

  /* ---------------------------------------------------------------- */
  /* 10. Quien hace el trabajo                                         */
  /* ---------------------------------------------------------------- */
  beat('calc', {
    position: 'bottom',
    kicker: 'Quién hace el trabajo',
    lines: [
      { text: `W_campo = −ΔU = +5,15·10${pow(-11)} J` },
      { text: `W_externo = ΔU = −5,15·10${pow(-11)} J`, hi: true },
    ],
  
    narr:
      'El campo hace trabajo positivo; el agente externo, negativo.',
  });

  /* ---------------------------------------------------------------- */
  /* 11. Resultado                                                     */
  /* ---------------------------------------------------------------- */
  beat('resultCard', {
    label: 'Trabajo necesario para traer la masa',
    value: `−5,15·10${pow(-11)} J`,
    sub: 'Es el trabajo del agente externo. El campo hace +5,15·10⁻¹¹ J.',
  
    narr:
      'El trabajo necesario sale negativo: no hay que empujar, hay que frenar.',
  });

  /* ---------------------------------------------------------------- */
  /* 12. Analisis del signo                                            */
  /* ---------------------------------------------------------------- */
  beat('steps', {
    kicker: 'Análisis del signo',
    steps: [
      'El campo y el desplazamiento van <b>en el mismo sentido</b>: la masa cae hacia los cuerpos → el campo hace trabajo <b>positivo</b>.',
      'Por eso el trabajo <b>necesario</b> sale negativo: no hay que empujar, hay que <b>frenar</b> la masa para que llegue sin acelerarse.',
      'El signo no es un error: significa que la masa llega al origen con <b>energía cinética</b> que alguien tuvo que dissipar.',
    ],
  
    narr:
      'El signo no es un error: la masa llega con energía de sobra.',
  });

  /* ---------------------------------------------------------------- */
  /* 13. Recap                                                         */
  /* ---------------------------------------------------------------- */
  beat('recap', {
    kicker: 'Lo que hay que saber',
    rows: [
      { k: 'El campo es conservativo', v: 'W = −ΔU · no depende del camino', color: 'var(--acc)' },
      { k: 'Energía potencial en O', v: `U(O) = −5,15·10${pow(-11)} J`, color: 'var(--b)' },
      { k: 'El campo hace +5,15·10⁻¹¹ J', v: 'el agente externo, −5,15·10⁻¹¹ J', color: 'var(--res)' },
    ],
  
    narr:
      'Campo conservativo, energía potencial y el signo del resultado.',
  });

  /* ---------------------------------------------------------------- */
  /* 13. Cierre                                                        */
  /* ---------------------------------------------------------------- */
  beat('outro', {
    kicker: 'Problema 2',
    title: 'El campo dibujado',
    sub: 'Líneas de campo y superficies equipotenciales: cómo se ve un campo que no se puede tocar.',
    badge: 'Física · 2º Bachillerato',
  });
}
