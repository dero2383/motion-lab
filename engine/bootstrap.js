/* ============================================================
   MOTION LAB — Arranque
   Carga los motores, el episodio pedido por ?ep= y expone
   la API de render (window.__seek / window.__duration).
   ============================================================ */

import { Episode, installSeekAPI, buildAmbience, ensureFonts, defineScene } from './engine.js';
import { scenes as textScenes } from './scenes/text.js';
import { scenes as planeScenes } from './scenes/plane.js';
import { scenes as fieldScenes } from './scenes/field.js';
import { scenes as workScenes } from './scenes/work.js';
import { scenes as conceptScenes } from './scenes/concept.js';
import { scenes as mapScenes } from './scenes/fieldmap.js';
import { scenes as simScenes } from './scenes/sim.js';

const ALL = {
  ...textScenes,
  ...planeScenes,
  ...fieldScenes,
  ...workScenes,
  ...conceptScenes,
  ...mapScenes,
  ...simScenes,
};
for (const [name, build] of Object.entries(ALL)) defineScene(name, build);

const params = new URLSearchParams(location.search);
const episodeName = params.get('ep') || 'ep01a-campo';

async function boot() {
  await ensureFonts();

  const ep = new Episode(document.getElementById('stage'));
  buildAmbience(ep);

  const mod = await import(`/episodes/${episodeName}.js`);
  mod.build(ep);

  installSeekAPI(ep, ep.ambience);

  window.__ep = ep;
  document.body.classList.add('is-ready');
  window.__ready = true;
}

boot().catch((err) => {
  console.error('[motion-lab] fallo al arrancar:', err);
  window.__error = String(err && err.stack ? err.stack : err);
  window.__ready = true;
});
