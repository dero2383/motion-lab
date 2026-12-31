/* ============================================================
   MOTION LAB — Volcado del texto visible en instantes dados
   Uso: node render/dump.mjs <episodio> <t1> <t2> ...
   ============================================================ */

import { startServer, openEpisode, seekTo } from './lib.mjs';

const argv = process.argv.slice(2);
const ep = argv[0] || 'ep01a-campo';
const times = argv.slice(1).map(Number);
if (!times.length) times.push(0);

const { server, port } = await startServer();
const { browser, page, duration } = await openEpisode(port, ep);

console.log(`Episodio: ${ep}  duracion: ${duration.toFixed(2)} s`);

for (const t of times) {
  await seekTo(page, t);
  const dump = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('#stage .layer').forEach((l) => {
      const op = parseFloat(getComputedStyle(l).opacity);
      if (op < 0.3) return;
      const parts = [];
      const html = l.innerText ? l.innerText.replace(/\s+/g, ' ').trim() : '';
      if (html) parts.push(html);
      l.querySelectorAll('svg text').forEach((t2) => {
        const s = (t2.textContent || '').trim();
        if (s) parts.push(`[svg] ${s}`);
      });
      if (parts.length) out.push({ op, cls: l.className, text: parts.join(' | ') });
    });
    return out;
  });
  console.log(`\n=== t = ${t.toFixed(2)} s ===`);
  if (!dump.length) console.log('  (sin texto visible)');
  for (const d of dump) console.log(`  (op ${d.op.toFixed(2)}) ${d.text}`);

  /* --- Control de maquetacion: etiquetas SVG que se solapan --- */
  const overlaps = await page.evaluate(() => {
    const items = [];
    document.querySelectorAll('#stage .layer').forEach((l) => {
      if (parseFloat(getComputedStyle(l).opacity) < 0.3) return;
      l.querySelectorAll('svg text').forEach((t2) => {
        const s = (t2.textContent || '').trim();
        if (!s) return;
        if (parseFloat(getComputedStyle(t2).opacity) < 0.15) return;
        const r = t2.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) return;
        items.push({ s, x: r.x, y: r.y, w: r.width, h: r.height });
      });
    });
    const hits = [];
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const a = items[i];
        const b = items[j];
        const ix = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
        const iy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
        if (ix > 3 && iy > 3) {
          hits.push(`${a.s} <> ${b.s}  (${Math.round(ix)}x${Math.round(iy)} px)`);
        }
      }
    }
    /* Fuera de la zona segura */
    const fuera = items
      .filter((i) => i.x < 0 || i.y < 0 || i.x + i.w > 1080 || i.y + i.h > 1920)
      .map((i) => i.s);
    return { hits, fuera };
  });
  if (overlaps.hits.length) console.log('  SOLAPES: ' + overlaps.hits.join(' · '));
  if (overlaps.fuera.length) console.log('  FUERA DE CUADRO: ' + overlaps.fuera.join(' · '));
}

await browser.close();
server.close();
