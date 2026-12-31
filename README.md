# MOTION LAB

Motor reutilizable para **videos explicativos verticales (1080×1920 / 9:16)** de
física e informática para 2º de Bachillerato.

> **Origen:** lo construí para ayudar a mi hijo a estudiar: convertir temas difíciles de física en episodios visuales claros, reproducibles y sin depender de servicios externos.

![Storyboard del episodio «Qué es un campo gravitatorio»](docs/preview.png)

Todo se renderiza **en local**: navegador headless (Chrome) + GSAP + FFmpeg.
Sin servicios externos, sin CDN, sin FOUT.

---

## 1. Idea central

> **Un episodio nuevo = un archivo de spec nuevo. Nada más.**

No se toca el motor para añadir un vídeo. El motor, los estilos, las escenas y el
renderizador son fijos; el *qué* se cuenta vive en `episodes/<nombre>.js`.

### Por qué un timeline maestro en `paused`

Todo el movimiento vive en **un único timeline GSAP en estado `paused`**. La
página expone `window.__seek(t)`, de modo que el renderizador puede pedir el
frame exacto `t/fps` sin depender del reloj real del navegador.

Consecuencias:

- **Reproducible**: el frame 300 siempre es el mismo. Render dos veces → mismo MP4.
- **Sin dropped frames**: no hay captura de pantalla en tiempo real; se posiciona y se dispara.
- **Sin parpadeo de red**: ni fuentes remotas ni webfonts que cargan a mitad de animación.

---

## 2. Estructura

```
motion-lab/
├─ app.html                 Shell de la página (stage 1080×1920)
├─ engine/
│  ├─ engine.js             Episode, defineScene, splitWords, countUp, tex, seek API
│  ├─ bootstrap.js          Registra escenas, carga ?ep=, expone __ep / __ready
│  ├─ tokens.css            Variables de diseño (color, tipografía, safe areas)
│  ├─ engine.css            Estructura del stage, fondo, capas
│  ├─ scenes.css            Estilos de cada escena
│  └─ scenes/
│     ├─ text.js             title, hook, dataset, formula, calc, recap, outro, steps
│     ├─ plane.js            plane, vector, vectorSum, resultCard, annotation, forcePair
│     ├─ field.js            fieldPanel
│     ├─ work.js             fall (caída desde el infinito con U y W en vivo)
│     ├─ concept.js          inverseSquare, fieldLines
│     └─ sim.js              moonFall (canvas: caída radial vs órbita)
├─ episodes/                ← UN ARCHIVO POR EPISODIO (aquí va el contenido)
│  ├─ ep01-fundamentos.js
│  ├─ ep01a-campo.js
│  ├─ ep01b-fuerza.js
│  └─ ep01c-trabajo.js
├─ render/
│  ├─ lib.mjs               Servidor estático + apertura de Chrome + seek
│  ├─ preview.mjs           Stills sueltos (revisión rápida)
│  ├─ render.mjs            Frames → MP4 (+ contact sheet, opcional WebP)
│  ├─ debug.mjs             Diagnóstico del timeline y del DOM
│  ├─ dump.mjs              Texto visible + solapes de etiquetas en instantes dados
│  ├─ probe-canvas.mjs      Lee los píxeles de un canvas (¿se mueve lo que debe?)
│  └─ narr.mjs              Calendario de narración (out/<ep>/narration.json)
├─ tools/
│  ├─ narrate.py            TTS por línea (edge-tts) → out/<ep>/narration.wav
│  └─ _check_audio.py       Verifica que cada línea suena en su beat
├─ vendor/                  GSAP + KaTeX + fuentes (autohospedadas)
├─ out/<episodio>/          mp4, contact-sheet.png, narration.wav, tts/, preview/
├─ lum2.py <episodio>       Sonda de píxeles: detecta frames vacíos
├─ ocr.ps1                  OCR nativo de Windows (verificación de respaldo)
└─ verify_ep01bc.py         Comprobación numérica del problema 1
```

---

## 3. Comandos

```powershell
cd motion-lab
$env:PATH = "C:\ffmpeg\bin;$env:PATH"   # FFmpeg debe estar en el PATH

# Stills de revisión (cada N segundos)
node render/preview.mjs ep01a-campo 1.0

# Render final
node render/render.mjs ep01a-campo 30        # 30 fps, preset medium
node render/render.mjs ep01a-campo 30 --preset=slow
node render/render.mjs ep01a-campo 30 --webp # añade WebP animado (lento)
node render/render.mjs ep01a-campo 30 --no-audio   # ignora narration.wav

# Narración (TTS) — 3 pasos
node render/narr.mjs ep01a-campo             # 1) calendario de beats → narration.json
python tools/narrate.py ep01a-campo          # 2) sintetiza y compone narration.wav
python tools/_check_audio.py ep01a-campo     # 3) ¿suena cada línea en su beat?
python tools/narrate.py ep01a-campo --force  # regenera la caché de voz
python tools/narrate.py ep01a-campo --voice es-ES-ElviraNeural --rate=-10%

# Diagnóstico del timeline
node render/debug.mjs ep01a-campo

# Texto exacto visible en ciertos instantes (la mejor verificación)
node render/dump.mjs ep01a-campo 12 19 26 33 40

# ¿Se mueve de verdad lo que hay dentro de un <canvas>?
node render/probe-canvas.mjs ep01-fundamentos 36 40 44

# Sonda de píxeles sobre los stills (¿hay frames vacíos?)
python lum2.py ep01a-campo

# OCR nativo de Windows (respaldo cuando dump.mjs no basta)
powershell -NoProfile -ExecutionPolicy Bypass -File .\ocr.ps1 -Dir ".\out\ep01a-campo\preview" -Filter "t0*.png"
```

Salida: `out/<episodio>/<episodio>.mp4` (+ `contact-sheet.png`).

---

## 4. Anatomía de un episodio

`episodes/ep01a-campo.js` exporta `build(ep)`.

```js
export function build(ep) {
  let t = 0;

  const OVERLAP = 0.35;
  const beat = (name, opts = {}) => {
    ep.use(name, { ...opts, at: t });
    t = ep.lastAt + ep.lastDuration - OVERLAP;   // encadenado con solape
    return t;
  };

  beat('title', {
    kicker: 'Física · 2º Bachillerato',
    title: 'El campo <em>gravitatorio</em> en un punto',
    sub: 'Problema 1 · Apartado a',
    narr: 'Apartado a: el campo gravitatorio en un punto.',
  });
  // ...
}
```

### Reglas de encadenado

- `t = ep.lastAt + ep.lastDuration - OVERLAP` → cada escena entra **0,35 s antes**
  de que termine la anterior. El fundido de salida se cruza con la entrada de la
  siguiente y **no hay micro-cortes en negro**.
- El **silencio** no se codifica en el schedule: cada escena trae su propio
  `hold` interno. Así el ritmo se ajusta desde la escena, no desde el timeline.
- `ep.use('plane', { persistent: true })` → la escena **no avanza el cursor**
  (el plano de coordenadas persiste durante todo el capítulo).
- `narr` (opcional) → lo que dice la voz en ese beat. Ver **§ 6 Narración**.

---

## 5. Catálogo de escenas

| Escena | Qué hace | Opciones clave |
|---|---|---|
| `title` | Portada | `kicker`, `title` (admite `<em>`), `sub` |
| `hook` | Gancho / pregunta | `kicker`, `text` |
| `dataset` | Tabla de datos | `kicker`, `rows[]` con `name`, `color`, `pairs[]` |
| `formula` | Fórmula KaTeX + leyenda de símbolos | `kicker`, `tex`, `keys[]` (`sym`,`text`,`value`) |
| `calc` | Bloque de cálculo (overlay inferior o centro) | `position`, `kicker`, `lines[]` (`text`, `hi`) |
| `steps` | Pasos numerados | `kicker`, `steps[]` |
| `recap` | Resumen en 3 filas | `kicker`, `rows[]` (`k`,`v`,`color`) |
| `outro` | Cierre + siguiente tema | `kicker`, `title`, `sub`, `badge` |
| `plane` | Plano de coordenadas persistente | `center`, `unit`, `range`, `points[]` |
| `vector` | Vector sobre el plano | `from`, `to`, `color`, `dashed`, `label`, `labelAt`, `anchor` |
| `vectorSum` | Suma de vectores | `from`, `to`, `vectors[]`, `sum` |
| `resultCard` | Tarjeta de resultado | `label`, `value`, `sub` |
| `fieldPanel` | Panel de campo (magnitudes reales) | `ref`, `a`, `b`, `sum`, `note` |
| `annotation` | Anotación sobre el plano | `text`, `at`, `anchor` |
| `forcePair` | Par acción-reacción sobre el plano | `from`, `to`, `colorA`, `colorB`, `labelA`, `labelB`, `offset` |
| `fall` | Masa cayendo desde el infinito con lectura en vivo de U y W | `target`, `sources[]`, `mass`, `G`, `dir`, `far`, `targetLabel` |
| `inverseSquare` | Ley 1/r² con flechas a escala real | `rows[]`, `note`, `massLabel`, `point1/2` |
| `fieldLines` | Líneas de campo + equipotenciales | `lines`, `innerLines`, `rings`, `note` |
| `moonFall` | Simulación: caída radial vs órbita | `note`, `colorFall`, `colorOrbit` |

### API del plano (`ep.refs.plane`)

```js
ep.refs.plane.addVector({ from, to, color, dashed, label, labelAt });
ep.refs.plane.emphasize('A');     // resalta un punto
ep.refs.plane.pulse('P');         // latido de atención
ep.refs.plane.focus([x, y]);      // mueve el foco
```

---

## 6. Narración

El texto va **dentro de cada beat** (misma fuente de verdad que el visual):

```js
beat('calc', {
  kicker: 'Campo en P',
  lines: [...],
  narr: 'Sumamos las dos contribuciones: la de A y la de B.',
});
```

`Episode.use()` registra cada beat en `ep.beats` (`beat`, `at`, `dur`, `narr`);
`render/narr.mjs` lo vuelca a `out/<ep>/narration.json` y `tools/narrate.py`
sintetiza, encaja y compone `out/<ep>/narration.wav`. `render.mjs` lo mezcla
automáticamente si el WAV existe.

### Reglas de encaje

| Parámetro | Valor | Por qué |
|---|---|---|
| `--lead` | 0,15 s | la voz entra justo después del fundido de entrada de la capa |
| `--gap` | 0,20 s | silencio mínimo antes de la línea siguiente |
| `--tempo-max` | 1,20 | si no cabe, acelera con `atempo` (máx. +20 %) |
| recorte | automático | edge-tts deja ≈1,2 s de silencio al final: se recorta |
| volumen | `loudnorm I=-16 TP=-1.5` | sonoridad uniforme entre episodios |

### Cómo se lee la tabla

```
  #  beat             ini   voz  bruto  hueco  ritmo  estado
  7  calc             25.30  3.93   4.57   3.91  x1.17  se pasa 0.02s
```

`bruto` = duración real de la voz · `hueco` = tiempo hasta el beat siguiente
(menos `lead` y `gap`) · **"se pasa 0,02 s" es correcto**: se come parte del
gap. Solo es un problema si se pasa más de 0,35 s (invadiría la línea
siguiente); el script lo marca como `ATENCION`.

### Cómo escribir el texto

- **Números en palabras**: "nueve coma dos seis por diez a la menos trece",
  nunca `9,26·10⁻¹³` (el TTS lo deletrea mal). Los dígitos exactos están en
  pantalla; la voz dice lo esencial.
- **Frases cortas, pocas comas.** Cada coma/paréntesis añade ≈0,25 s de pausa.
  El ritmo real medido a `--rate=-5%` es ≈2,5–3,5 palabras/s; un hueco de 3,5 s
  admite ≈10 palabras, uno de 7 s ≈20.
- **Un beat corto (<1,5 s) no lleva narración** (típicamente `outro`).
- Los beats de resultado llevan la **lectura cualitativa** ("apunta 51° por
  debajo del eje equis"), no la repetición de todos los dígitos.

### Caché y voz

La caché vive en `out/<ep>/tts/<sha1>.mp3`, indexada por `voz + rate + pitch +
texto`: cambiar el texto de una línea solo re-sintetiza esa línea. Voces es-ES
disponibles: `es-ES-AlvaroNeural` (por defecto), `es-ES-ElviraNeural`,
`es-ES-XimenaNeural`.

---

## 7. Paleta y tipografía

Definidas en `engine/tokens.css`:

| Token | Uso |
|---|---|
| `--a` (cian `#4fc3f7`) | Cuerpo A, magnitudes de A |
| `--b` (ámbar `#ff8a5b`) | Cuerpo B, magnitudes de B |
| `--res` (lima `#c6f24e`) | Resultado, punto P |
| `--f` (violeta `#a78bfa`) | Fórmulas |

- Display: **Outfit** 700 (títulos, 2–3 líneas máximo)
- Texto: **Space Grotesk** 500/600
- Datos y fórmulas: **JetBrains Mono** 400/700
- Safe areas para Reels/TikTok: `--safe-t 112`, `--safe-b 252`, `--safe-x 64`

---

## 8. Reglas de diseño (no negociables)

1. **Cero emojis.** Tipografía y color, nada más.
2. **Cero etiquetas de metatexto** ("en esta escena vemos…", "paso 1 de 5").
3. **Display grande**: 2–3 líneas máximo, nunca un párrafo de titular.
4. **Fondo con profundidad**: glow radial + retícula + grano. Nunca negro plano.
5. **Solo GSAP mueve cosas.** Nada de animaciones CSS.
6. **Safe areas** para que la UI de Reels/TikTok no tape el contenido.
7. **Colores con significado fijo** en toda la serie: cian = A, ámbar = B, lima = resultado.

---

## 9. Trampas ya resueltas (no repetirlas)

| Trampa | Síntoma | Solución ya aplicada |
|---|---|---|
| Hijos en `paused: true` | `master.duration() = 0`, playheads congelados | Los timelines de escena **NO** van en `paused`; solo `master` y `ambience` |
| `splitWords` con `innerHTML` | Spans desconectados del DOM, `<em>` destruido | Devuelve spans **vivos** preservando inline |
| Capas visibles antes de su turno | Una escena posterior con fondo opaco **tapa** todo lo anterior | `Episode.layer()` nace con `opacity: 0`; la escena la revela con un fundido de 0,42 s |
| Bucles de ambiente infinitos | `ambience.duration()` = `Infinity` → NaN al modular | Ida y vuelta de 10,5 s (bucle cerrado y finito) |
| Captura por `file://` | Los ES modules no cargan | Servidor HTTP local (`render/lib.mjs`) |
| Fuentes por CDN | FOUT a mitad de animación | Fuentes autohospedadas + `ensureFonts()` antes de empezar |
| `labelAt` del vector | La etiqueta cae **fuera** del encuadre | `labelAt` está en **píxeles**, no en unidades del mundo |
| Etiquetas que se pisan | Texto encima de otro texto (ilegible) | `dump.mjs` detecta solapes en cada instante; las etiquetas móviles se desvanecen antes de llegar a su destino |
| Masa que cae "desde el infinito" | La bola pasa 3 s fuera de cuadro | `far` pequeño (≈7) + `power1.in`: entra pronto y la lectura de U/W se ve cambiar |
| Voz que no cabe en su beat | La frase se corta a mitad de palabra o pisa la siguiente | `narrate.py` mide, acelera (`atempo`) y **no recorta**: solo avisa. Si avisa, se acorta el texto |
| Silencio de edge-tts | 1,2 s de cola por línea → todo "no cabe" | Recorte automático del silencio inicial/final antes de medir |
| Símbolos en el texto TTS | Lee "punto y coma quince" o deletrea unidades | La narración se escribe en palabras; los símbolos se quedan en pantalla |

---

## 10. Estado de la serie

| Episodio | Estado | Duración | Contenido |
|---|---|---|---|
| `ep01-fundamentos` | ✅ Renderizado + voz | 51,5 s | Base: ley de Newton, 1/r², qué es un campo, líneas de campo, la Luna cayendo |
| `ep01a-campo` | ✅ Renderizado + voz | 46,2 s | Problema 1a: vector intensidad de campo en P |
| `ep01b-fuerza` | ✅ Renderizado + voz | 53,0 s | Problema 1b: fuerza gravitatoria entre A y B |
| `ep01c-trabajo` | ✅ Renderizado + voz | 56,3 s | Problema 1c: trabajo desde el infinito hasta el origen |
| `ep02-lineas` | ⬜ Pendiente | — | Problema 2: líneas de campo y equipotenciales (M, M/2, 2M) |
| `ep03-orbitas` | ⬜ Pendiente | — | Problema 3: sonda en Marte + chatarra que cae a la Tierra |

Los cuatro MP4 salen con **H.264 CRF 17 + AAC 48 kHz mono a −16 LUFS** y la voz
sincronizada beat a beat (verificado extrayendo el audio del propio MP4 con
`tools/_check_audio.py --wav`).

Todos los valores numéricos de EP01 están **verificados con Python**
(`verify_physics.py` y `motion-lab/verify_ep01bc.py`) y coinciden con la
solución manuscrita del enunciado. Además, `node render/dump.mjs` extrae el
texto real del DOM en cualquier instante: es la verificación más fiable de que
lo que se ve en pantalla es lo que debe verse.

---

**Deriz Gutiérrez** · [github.com/dero2383](https://github.com/dero2383) · [dero2383@gmail.com](mailto:dero2383@gmail.com)
