/* ============================================================
   MOTION LAB — Sonda de SVG por capa
   ------------------------------------------------------------
   Para cada capa del episodio cuenta nodos, detecta NaN en los
   `d`/`cx`/`cy` y mide el bbox real de lo dibujado. Sirve para
   verificar que una escena procedural (líneas de campo, órbitas)
   ha generado geometría válida y no un lienzo vacío.

   Uso: node render/probe-svg.mjs <episodio> [índice de capa]
   ============================================================ */

import { startServer, openEpisode } from './lib.mjs';

const argv = process.argv.slice(2);
const ep = argv.find((a) => !a.startsWith('--')) || 'ep02-lineas';
const only = argv[1] != null && !argv[1].startsWith('--') ? Number(argv[1]) : null;
const withPaths = argv.includes('--paths');

const { server, port } = await startServer();
const { browser, page } = await openEpisode(port, ep);

const report = await page.evaluate((withPaths) => {
  const num = (v) => {
    const n = Number(v);
    return Number.isFinite(n);
  };
  return [...document.querySelectorAll('.layer')].map((layer, i) => {
    const svg = layer.querySelector('svg');
    const paths = [...layer.querySelectorAll('path')];
    const circles = [...layer.querySelectorAll('circle')];
    const texts = [...layer.querySelectorAll('text')].map((t) => t.textContent.trim());

    const nan = [
      ...paths.filter((p) => !p.getAttribute('d') || /NaN|Infinity/.test(p.getAttribute('d'))),
      ...circles.filter((c) => !['cx', 'cy', 'r'].every((a) => num(c.getAttribute(a)))),
    ].length;

    let box = null;
    if (svg) {
      try {
        const b = svg.getBBox();
        box = { w: Math.round(b.width), h: Math.round(b.height) };
      } catch {
        box = null;
      }
    }

    const lenStats = paths
      .map((p) => {
        try {
          return p.getTotalLength();
        } catch {
          return 0;
        }
      })
      .filter((v) => v > 0);

    const detail = withPaths
      ? paths.map((p) => {
          const d = p.getAttribute('d') || '';
          const m = d.match(/M([-\d.]+),([-\d.]+)/);
          const ends = d.match(/[-\d.]+,[-\d.]+(?=[A-Za-z]?$|[^,]*$)/g);
          const last = ends ? ends[ends.length - 1].split(',') : ['?', '?'];
          let len = 0;
          try {
            len = p.getTotalLength();
          } catch {}
          return {
            cls: p.getAttribute('class') || '',
            from: m ? [+m[1], +m[2]] : null,
            to: [+last[0], +last[1]],
            len: Math.round(len),
          };
        })
      : null;

    return {
      i,
      paths: paths.length,
      circles: circles.length,
      texts,
      nan,
      box,
      minLen: lenStats.length ? Math.round(Math.min(...lenStats)) : 0,
      maxLen: lenStats.length ? Math.round(Math.max(...lenStats)) : 0,
      detail,
    };
  });
}, withPaths);

await browser.close();
server.close();

for (const r of report) {
  if (only != null && r.i !== only) continue;
  console.log(`\n=== capa ${r.i} ===`);
  console.log(`  paths ${r.paths}  circles ${r.circles}  NaN ${r.nan}`);
  if (r.paths) console.log(`  longitud de trazo: ${r.minLen} … ${r.maxLen} px`);
  if (r.box) console.log(`  bbox: ${r.box.w} × ${r.box.h}`);
  if (r.texts.length) console.log(`  textos: ${r.texts.join(' | ')}`);
  if (r.detail) {
    r.detail.forEach((p, k) => {
      const f = p.from ? `${p.from.map((v) => v.toFixed(0)).join(',')}` : '—';
      const t = p.to.map((v) => (Number.isFinite(v) ? v.toFixed(0) : '?')).join(',');
      console.log(`    [${String(k).padStart(2)}] ${p.cls.slice(0, 14).padEnd(14)} ${f.padStart(9)} → ${t.padStart(9)}  ${String(p.len).padStart(4)} px`);
    });
  }
}
console.log('');
