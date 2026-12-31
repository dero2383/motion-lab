/* ============================================================
   MOTION LAB — Preview: capturas sueltas para revisar diseño
   Uso: node render/preview.mjs [episodio] [cadaCuantosSegundos]
   ============================================================ */

import fs from 'node:fs';
import path from 'node:path';
import { ROOT, startServer, openEpisode, seekTo } from './lib.mjs';

const ep = process.argv[2] || 'ep01a-campo';
const every = Number(process.argv[3] || 2);

const outDir = path.join(ROOT, 'out', ep, 'preview');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const { server, port } = await startServer();
const { browser, page, duration } = await openEpisode(port, ep);

console.log(`Episodio: ${ep}`);
console.log(`Duracion: ${duration.toFixed(2)} s`);

let n = 0;
for (let t = 0; t < duration; t += every) {
  await seekTo(page, t);
  const file = path.join(outDir, `t${String(t.toFixed(1)).padStart(5, '0').replace('.', '_')}.png`);
  await page.screenshot({ path: file, type: 'png' });
  n++;
  process.stdout.write(`\rCapturados ${n} fotogramas (t=${t.toFixed(1)}s)   `);
}

console.log(`\nListo: ${n} fotogramas en ${outDir}`);

await browser.close();
server.close();
