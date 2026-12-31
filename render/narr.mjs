/* ============================================================
   MOTION LAB — Calendario de narracion de un episodio
   ------------------------------------------------------------
   Abre el episodio, lee ep.beats (nombre, inicio, duracion y
   texto de narracion) y escribe out/<ep>/narration.json.

   Uso: node render/narr.mjs <episodio> [--json]
   ============================================================ */

import fs from 'node:fs';
import path from 'node:path';
import { ROOT, startServer, openEpisode } from './lib.mjs';

const argv = process.argv.slice(2);
const ep = argv.find((a) => !a.startsWith('--')) || 'ep01a-campo';
const onlyJson = argv.includes('--json');

const { server, port } = await startServer();
const { browser, page, duration } = await openEpisode(port, ep);

const beats = await page.evaluate(() => window.__ep.beats);

await browser.close();
server.close();

const outDir = path.join(ROOT, 'out', ep);
fs.mkdirSync(outDir, { recursive: true });

const payload = {
  episode: ep,
  duration: Number(duration.toFixed(3)),
  generatedAt: new Date().toISOString(),
  beats,
};
const file = path.join(outDir, 'narration.json');
fs.writeFileSync(file, JSON.stringify(payload, null, 2), 'utf8');

if (onlyJson) {
  console.log(file);
  process.exit(0);
}

/* --- Tabla legible: hueco real de cada beat hasta el siguiente --- */
console.log(`\n${ep}  ·  ${duration.toFixed(2)} s  ·  ${beats.length} beats\n`);
console.log('  #  beat               ini   turno  dur   texto');
console.log('  ' + '-'.repeat(110));

let missing = 0;
for (let i = 0; i < beats.length; i++) {
  const b = beats[i];
  const next = beats[i + 1];
  const slot = (next ? next.at : duration) - b.at;
  const txt = b.narr ? b.narr : '—';
  if (!b.narr) missing++;
  console.log(
    `  ${String(i).padStart(2)}  ${b.beat.padEnd(17)} ${b.at.toFixed(2).padStart(5)} ` +
      `${slot.toFixed(2).padStart(6)} ${b.dur.toFixed(2).padStart(5)}  ${txt}`
  );
}
console.log(`\nSin narracion: ${missing}/${beats.length}`);
console.log(`JSON: ${file}\n`);
