/* Diagnostico del estado del timeline maestro */
import { startServer, openEpisode, seekTo } from './lib.mjs';

const ep = process.argv[2] || 'ep01a-campo';
const { server, port } = await startServer();
const { browser, page } = await openEpisode(port, ep, { log: false });

const info = await page.evaluate(() => {
  const ep = window.__ep;
  const kids = ep.master.getChildren();
  return {
    masterDur: ep.master.duration(),
    masterChildren: kids.length,
    lastAt: ep.lastAt,
    lastDuration: ep.lastDuration,
    kids: kids.slice(0, 4).map((k) => ({
      type: k.constructor.name,
      dur: k.duration(),
      totalDur: k.totalDuration(),
      start: k.startTime(),
      paused: k.paused(),
      time: k.time(),
      children: k.getChildren ? k.getChildren().length : -1,
    })),
    layers: document.querySelectorAll('#stage .layer').length,
  };
});

console.log(JSON.stringify(info, null, 2));

// Estado visual de la portada en distintos instantes
for (const t of [0.5, 2, 4]) {
  await seekTo(page, t);
  const s = await page.evaluate(() => {
    const h1 = document.querySelector('.display');
    const w = h1 ? h1.querySelectorAll('.w') : [];
    const layer = document.querySelector('#stage .layer');
    return {
      h1Opacity: h1 ? getComputedStyle(h1).opacity : null,
      h1Rect: h1 ? JSON.stringify(h1.getBoundingClientRect()) : null,
      words: w.length,
      word0Opacity: w[0] ? getComputedStyle(w[0]).opacity : null,
      word0Transform: w[0] ? getComputedStyle(w[0]).transform : null,
      layerOpacity: layer ? getComputedStyle(layer).opacity : null,
    };
  });
  console.log(`t=${t}`, JSON.stringify(s));
}

await browser.close();
server.close();
