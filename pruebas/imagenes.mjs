// Rehace la imagen para compartir (assets/compartir.jpg, 1200 × 630) y los iconos PNG (assets/marca/icono-180.png y -192.png)
// a partir del diseño de la web: letras de fuentes-web/, assets/img/portada.svg y assets/marca/icono.svg.
//   CHROME=<chrome.exe> node pruebas/imagenes.mjs              propuesta: la imagen dice «Propuesta de web de ImpactWere»
//   CHROME=<chrome.exe> node pruebas/imagenes.mjs --oficial    el día que sea su web: sin esa línea
// Si cambian las fotos (la de la portada), vuelve a lanzarlo. Usa el puppeteer-core de la instalación global de hyperframes.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { requiere } from './barrido.mjs';

const W = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..').replace(/\\/g, '/');
const oficial = process.argv.includes('--oficial');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'attrezzo-'));
const portada = fs.readdirSync(`${W}/assets/img`).find((f) => /^portada\./.test(f));
fs.writeFileSync(path.join(tmp, 'compartir.html'), `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:IS;src:url(file:///${W}/fuentes-web/instrument-serif-latin-d65c2644.woff2)}
@font-face{font-family:IS;font-style:italic;src:url(file:///${W}/fuentes-web/instrument-serif-latin-253e49fe.woff2)}
@font-face{font-family:MR;font-weight:400 800;src:url(file:///${W}/fuentes-web/manrope-latin-58ee1998.woff2)}
html,body{margin:0;width:1200px;height:630px;background:radial-gradient(60% 90% at 82% 20%,rgba(169,201,178,.55),transparent),#fbf9f5;color:#2a2723;overflow:hidden}
.t{position:absolute;left:80px;top:110px;width:640px}
.c{font:700 22px MR;letter-spacing:.16em;text-transform:uppercase;color:#785826}
h1{font:400 150px/1 IS;margin:18px 0 0}h1 em{color:#785826}
.d{font:500 30px/1.4 MR;color:#5b554d;margin-top:28px}
.p{position:absolute;left:80px;bottom:56px;font:600 20px MR;color:#fff;background:#2c4a37;padding:8px 16px;border-radius:999px}
.f{position:absolute;right:80px;top:60px;width:400px;height:510px;border-radius:200px 200px 22px 22px;overflow:hidden;box-shadow:0 30px 60px rgba(63,54,38,.18);outline:2px solid #c9a46a;outline-offset:10px}
.f img{width:100%;height:100%;object-fit:cover}
</style></head><body><div class="t"><div class="c">Peluquería en Guadalajara</div><h1>Attrezzo<em>'S</em></h1>
<div class="d">C. de Jorge Luis Borges, 16<br>949 20 21 68</div></div>
${oficial ? '' : '<div class="p">Propuesta de web de ImpactWere · No es la web oficial</div>'}
<div class="f"><img src="file:///${W}/assets/img/${portada}"></div></body></html>`);
fs.writeFileSync(path.join(tmp, 'icono.html'), `<!DOCTYPE html><html><head><style>html,body{margin:0;background:#fbf9f5}img{display:block;width:100vw;height:100vh}</style></head><body><img src="file:///${W}/assets/marca/icono.svg"></body></html>`);
const b = await requiere('puppeteer-core').launch({ executablePath: process.env.CHROME, headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage();
await p.setViewport({ width: 1200, height: 630 });
await p.goto(`file:///${tmp}/compartir.html`, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await new Promise((r) => setTimeout(r, 500));
await p.screenshot({ path: `${W}/assets/compartir.jpg`, type: 'jpeg', quality: 82 });
for (const n of [180, 192]) {
  await p.setViewport({ width: n, height: n });
  await p.goto(`file:///${tmp}/icono.html`, { waitUntil: 'load' }); await new Promise((r) => setTimeout(r, 300));
  await p.screenshot({ path: `${W}/assets/marca/icono-${n}.png`, type: 'png' });
}
console.log(`Hechas assets/compartir.jpg${oficial ? ' (oficial)' : ' (propuesta)'} y assets/marca/icono-180.png, icono-192.png`);
await Promise.race([b.close(), new Promise((r) => setTimeout(r, 3000))]);
fs.rmSync(tmp, { recursive: true, force: true });
process.exit(0);
