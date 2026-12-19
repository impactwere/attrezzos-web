// Rehace la imagen para compartir (assets/compartir.jpg, 1200 × 630) y los iconos PNG (assets/marca/icono-180.png y -192.png)
// a partir del diseño de la web: letras de fuentes-web/, assets/foto/salon.webp y assets/marca/icono.svg.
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
fs.writeFileSync(path.join(tmp, 'compartir.html'), `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:FR;font-weight:600;src:url(file:///${W}/fuentes-web/fraunces-latin-a670ed6d.woff2)}
@font-face{font-family:SS;font-weight:400 600;src:url(file:///${W}/fuentes-web/source-sans-3-latin-48884e38.woff2)}
html,body{margin:0;width:1200px;height:630px;background:#f7f1e8;color:#3a2a1e;overflow:hidden}
.f{position:absolute;inset:0}.f img{width:100%;height:100%;object-fit:cover;object-position:72% 50%}
.f:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(247,241,232,.95) 0%,rgba(247,241,232,.78) 38%,rgba(247,241,232,0) 66%)}
.t{position:absolute;left:80px;top:150px;width:620px}
h1{font:600 132px/.95 FR;letter-spacing:-.035em;margin:0}
.d{font:500 32px/1.4 SS;color:#6a5444;margin-top:30px}
.p{position:absolute;left:80px;bottom:56px;font:600 21px SS;color:#fffaf3;background:#3a2a1e;padding:9px 18px;border-radius:999px}
</style></head><body><div class="f"><img src="file:///${W}/assets/foto/salon.webp"></div><div class="t"><h1>Attrezzo'S</h1>
<div class="d">Peluquería en Guadalajara<br>C. de Jorge Luis Borges, 16 · 949 20 21 68</div></div>
${oficial ? '' : '<div class="p">Propuesta de web de ImpactWere · No es la web oficial · Imagen hecha con IA</div>'}
</body></html>`);
fs.writeFileSync(path.join(tmp, 'icono.html'), `<!DOCTYPE html><html><head><style>html,body{margin:0;background:#f7f1e8}img{display:block;width:100vw;height:100vh}</style></head><body><img src="file:///${W}/assets/marca/icono.svg"></body></html>`);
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
