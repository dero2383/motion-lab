/* ============================================================
   MOTION LAB — Render completo: frames deterministas -> MP4
   Uso: node render/render.mjs [episodio] [fps] [--keep]
   ============================================================ */

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, W, H, startServer, openEpisode, seekTo } from './lib.mjs';

const argv = process.argv.slice(2);
const flags = argv.filter((a) => a.startsWith('--'));
const positional = argv.filter((a) => !a.startsWith('--'));
const ep = positional[0] || 'ep01a-campo';
const fps = Number(positional[1] || 30);
const keep = flags.includes('--keep');
const webp = flags.includes('--webp');
const preset = (flags.find((f) => f.startsWith('--preset=')) || '--preset=medium').split('=')[1];

const outDir = path.join(ROOT, 'out', ep);
const framesDir = path.join(outDir, 'frames');
fs.rmSync(framesDir, { recursive: true, force: true });
fs.mkdirSync(framesDir, { recursive: true });

const t0 = Date.now();
const { server, port } = await startServer();
const { browser, page, duration } = await openEpisode(port, ep);

const total = Math.ceil(duration * fps);
console.log(`Episodio  : ${ep}`);
console.log(`Duracion  : ${duration.toFixed(2)} s`);
console.log(`Frames    : ${total} @ ${fps} fps  (${W}x${H})`);

for (let i = 0; i < total; i++) {
  const t = i / fps;
  await seekTo(page, t);
  const file = path.join(framesDir, `f_${String(i).padStart(5, '0')}.jpg`);
  await page.screenshot({ path: file, type: 'jpeg', quality: 94 });
  if (i % 30 === 0 || i === total - 1) {
    const pct = ((i / total) * 100).toFixed(0);
    const el = (Date.now() - t0) / 1000;
    process.stdout.write(`\r  ${pct}%  frame ${i + 1}/${total}  (${el.toFixed(0)}s)      `);
  }
}

await browser.close();
server.close();
console.log(`\nCaptura terminada en ${((Date.now() - t0) / 1000).toFixed(1)} s`);

/* ---------------- Encode ---------------- */

function ffmpeg(args, label) {
  console.log(`\n> ${label}`);
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], {
    stdio: ['ignore', 'inherit', 'inherit'],
  });
  if (r.status !== 0) {
    throw new Error(`ffmpeg fallo en "${label}" (codigo ${r.status})`);
  }
}

const mp4 = path.join(outDir, `${ep}.mp4`);
const noAudio = flags.includes('--no-audio');
const narration = path.join(outDir, 'narration.wav');
const withAudio = !noAudio && fs.existsSync(narration);

ffmpeg(
  [
    '-framerate', String(fps),
    '-i', path.join(framesDir, 'f_%05d.jpg'),
    '-c:v', 'libx264',
    '-preset', preset,
    '-crf', '17',
    '-pix_fmt', 'yuv420p',
    '-r', String(fps),
    '-movflags', '+faststart',
    mp4,
  ],
  'MP4 (H.264, CRF 17)'
);

/* ---------------- Audio (narracion TTS) ---------------- */

if (withAudio) {
  const tmp = path.join(outDir, `${ep}.audio.mp4`);
  ffmpeg(
    [
      '-i', mp4,
      '-i', narration,
      '-c:v', 'copy',
      '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11:linear=true',
      '-c:a', 'aac',
      '-b:a', '160k',
      '-ar', '48000',
      '-shortest',
      '-movflags', '+faststart',
      tmp,
    ],
    'Audio (narracion)'
  );
  fs.rmSync(mp4, { force: true });
  fs.renameSync(tmp, mp4);
} else if (!noAudio) {
  console.log('\nAviso: sin narration.wav, el MP4 sale mudo.');
  console.log(`Genera la narracion con:  node render/narr.mjs ${ep}  &&  python tools/narrate.py ${ep}`);
}

/* ---------------- Hoja de contactos ---------------- */

const step = Math.max(1, Math.floor(total / 16));
try {
  ffmpeg(
    [
      '-framerate', String(fps),
      '-i', path.join(framesDir, 'f_%05d.jpg'),
      '-vf', `select='not(mod(n\\,${step}))',scale=252:-1,tile=4x4`,
      '-frames:v', '1',
      path.join(outDir, 'contact-sheet.png'),
    ],
    'Hoja de contactos'
  );
} catch (e) {
  console.warn('No se pudo generar la hoja de contactos:', e.message);
}

/* ---------------- WebP / GIF opcionales ---------------- */

if (webp) {
  try {
    ffmpeg(
      [
        '-framerate', String(fps),
        '-i', path.join(framesDir, 'f_%05d.jpg'),
        '-vcodec', 'libwebp_anim',
        '-lossless', '0',
        '-q:v', '68',
        '-loop', '0',
        path.join(outDir, `${ep}.webp`),
      ],
      'WebP animado'
    );
  } catch (e) {
    console.warn('No se pudo generar el WebP:', e.message);
  }
}

if (!keep) {
  fs.rmSync(framesDir, { recursive: true, force: true });
  console.log('\nFrames temporales eliminados (usa --keep para conservarlos)');
}

const size = (fs.statSync(mp4).size / 1024 / 1024).toFixed(2);
console.log(`\nListo: ${mp4}  (${size} MB)`);
console.log(`Total: ${((Date.now() - t0) / 1000).toFixed(1)} s`);
