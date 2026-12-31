/* ============================================================
   MOTION LAB — Sonda del canvas de simulacion
   Lee los pixeles reales del canvas y localiza las dos lunas
   (ambar = caida, cian = orbita) en coordenadas del canvas.
   Uso: node render/probe-canvas.mjs <episodio> <t1> <t2> ...
   ============================================================ */

import { startServer, openEpisode, seekTo } from './lib.mjs';

const argv = process.argv.slice(2);
const ep = argv[0] || 'ep01-fundamentos';
const times = argv.slice(1).map(Number);

const { server, port } = await startServer();
const { browser, page } = await openEpisode(port, ep);

for (const t of times) {
  await seekTo(page, t);
  const res = await page.evaluate(() => {
    const cv = document.querySelector('canvas');
    if (!cv) return { err: 'sin canvas' };
    const ctx = cv.getContext('2d');
    const { width: W, height: H } = cv;
    const img = ctx.getImageData(0, 0, W, H).data;

    const blobs = { amber: [], cyan: [] };
    for (let y = 0; y < H; y += 2) {
      for (let x = 0; x < W; x += 2) {
        const i = (y * W + x) * 4;
        const r = img[i];
        const g = img[i + 1];
        const b = img[i + 2];
        const a = img[i + 3];
        if (a < 220) continue;
        if (r > 200 && g > 100 && g < 190 && b < 130) blobs.amber.push([x, y]);
        if (r < 130 && g > 160 && b > 200) blobs.cyan.push([x, y]);
      }
    }
    const stat = (pts) => {
      if (!pts.length) return null;
      let sx = 0;
      let sy = 0;
      let minx = 1e9;
      let maxx = -1;
      let miny = 1e9;
      let maxy = -1;
      for (const [x, y] of pts) {
        sx += x;
        sy += y;
        minx = Math.min(minx, x);
        maxx = Math.max(maxx, x);
        miny = Math.min(miny, y);
        maxy = Math.max(maxy, y);
      }
      return {
        n: pts.length,
        cx: Math.round(sx / pts.length),
        cy: Math.round(sy / pts.length),
        box: [minx, miny, maxx, maxy],
      };
    };
    return { W, H, amber: stat(blobs.amber), cyan: stat(blobs.cyan) };
  });

  const s = (o) => (o ? `n=${o.n} centro=(${o.cx},${o.cy}) caja=${JSON.stringify(o.box)}` : '—');
  console.log(`t=${t.toFixed(2)}s  canvas ${res.W}x${res.H}`);
  console.log(`   caida (ambar): ${s(res.amber)}`);
  console.log(`   orbita (cian): ${s(res.cyan)}`);
}

await browser.close();
server.close();
