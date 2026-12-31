/* ============================================================
   MOTION LAB — Utilidades de render
   Servidor estatico local + navegador headless con Chrome.
   ============================================================ */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const W = 1080;
export const H = 1920;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

export function startServer(root = ROOT) {
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0]);
    const rel = url === '/' ? '/app.html' : url;
    const file = path.join(root, path.normalize(rel).replace(/^([/\\])+/, ''));
    if (!file.startsWith(root)) {
      res.writeHead(403).end('prohibido');
      return;
    }
    fs.readFile(file, (err, buf) => {
      if (err) {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('no encontrado: ' + rel);
        return;
      }
      res.writeHead(200, {
        'content-type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
        'cache-control': 'no-store',
      });
      res.end(buf);
    });
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

export async function openEpisode(port, episodeName, { log = true } = {}) {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: [
      '--force-color-profile=srgb',
      '--disable-lcd-text',
      '--font-render-hinting=none',
      '--hide-scrollbars',
      '--mute-audio',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
    ],
  });

  const page = await browser.newPage({
    viewport: { width: W, height: H },
    deviceScaleFactor: 1,
  });

  if (log) {
    page.on('console', (m) => {
      if (m.type() === 'error' || m.type() === 'warning') console.log(`[pagina:${m.type()}]`, m.text());
    });
    page.on('pageerror', (e) => console.error('[pagina:error]', e.message));
  }

  await page.goto(`http://127.0.0.1:${port}/app.html?ep=${episodeName}`, { waitUntil: 'networkidle' });
  await page.waitForFunction('window.__ready === true', { timeout: 45000 });

  const err = await page.evaluate(() => window.__error || null);
  if (err) {
    await browser.close();
    throw new Error('El episodio fallo al cargar:\n' + err);
  }

  const duration = await page.evaluate(() => window.__duration());
  return { browser, page, duration };
}

/** Avanza el reloj maestro al instante t y espera al pintado. */
export async function seekTo(page, t) {
  await page.evaluate(async (time) => {
    window.__seek(time);
    await new Promise((resolve) => {
      let done = false;
      const fin = () => {
        if (!done) {
          done = true;
          resolve();
        }
      };
      requestAnimationFrame(() => requestAnimationFrame(fin));
      setTimeout(fin, 120);
    });
  }, t);
}
