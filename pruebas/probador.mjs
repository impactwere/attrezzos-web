// Probador y melena de la portada: cortar, teñir, puntas y mechas, teclado, guardar la imagen y «menos movimiento».
// CHROME=<chrome.exe> node pruebas/probador.mjs http://127.0.0.1:8801
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const req = createRequire(import.meta.url); let pup;
try { pup = req('puppeteer-core'); } catch { const g = execSync('npm root -g').toString().trim(); try { pup = req(`${g}/puppeteer-core`); } catch { pup = req(`${g}/hyperframes/node_modules/puppeteer-core`); } }
const URL = process.argv[2] || 'http://127.0.0.1:8801', ms = (t) => new Promise((r) => setTimeout(r, t));
const nav = await (pup.default || pup).launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
let mal = 0; const ok = (b, t, d = '') => { if (!b) mal++; console.log(`  ${b ? '✓' : '✗'} ${t}${b ? '' : ' → ' + d}`); };
const p = await nav.newPage(); const errores = []; p.on('pageerror', (e) => errores.push(e.message)); p.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
await p.setViewport({ width: 1280, height: 860 }); await p.goto(URL, { waitUntil: 'load' });
const color = () => p.evaluate(() => { const c = document.createElement('canvas'); c.width = 60; c.height = 80; const g = c.getContext('2d'); g.drawImage(document.getElementById('probadorLienzo'), 0, 0, 60, 80); return { alto: [...g.getImageData(40, 24, 1, 1).data].slice(0, 3), bajo: [...g.getImageData(42, 46, 1, 1).data].slice(0, 3), hombro: [...g.getImageData(42, 58, 1, 1).data].slice(0, 3) }; });
const calma = async () => { for (let i = 0; i < 60; i++) { if (await p.evaluate(() => attrezzoProbador.quieto() && document.getElementById('probadorFoto').classList.contains('listo') && !document.getElementById('probadorFoto').classList.contains('cargando'))) return; await ms(120); } };
const lejos = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
const pulsa = async (s) => { await p.evaluate((q) => document.querySelector(q).click(), s); await ms(200); await calma(); };
const texto = () => p.$eval('#eleccion', (e) => e.firstChild.textContent);

await pulsa('[data-corte="melena"]'); ok(await texto() === 'Melena · Castaño', 'pulsar antes de llegar al probador funciona', await texto());
const largo = await color(); await pulsa('[data-corte="bob"]'); const corto = await color();
ok(lejos(largo.hombro, corto.hombro) > 90, 'al cortar a bob desaparece el pelo del hombro', JSON.stringify([largo.hombro, corto.hombro]));
await pulsa('[data-tono="platino"]'); const platino = await color();
ok(lejos(platino.alto, corto.alto) > 120, 'el tinte platino aclara el pelo', JSON.stringify([corto.alto, platino.alto]));
await pulsa('[data-tono="castano"]'); await pulsa('[data-modo="puntas"]'); const puntas = await color();
ok(lejos(puntas.alto, corto.alto) < 45 && lejos(puntas.bajo, corto.bajo) > 40, '«solo puntas» deja la raíz como estaba', JSON.stringify([corto, puntas]));
ok(await texto() === 'Bob · Castaño con puntas en rubio miel', 'la elección se lee entera', await texto());
await pulsa('[data-modo="todo"]');
await p.focus('#tijera'); await p.keyboard.press('ArrowDown'); await ms(200); await calma(); ok(await texto() === 'Media melena · Castaño', 'la tijera baja con el teclado', await texto());
await p.keyboard.press('Home'); await ms(200); await calma(); ok((await texto()).startsWith('Pixie'), 'Inicio lleva al corte más corto', await texto());
ok(await p.$eval('#tijera', (e) => /Pixie/.test(e.getAttribute('aria-valuetext'))), 'el lector de pantalla oye el corte, no un número');
const todos = await p.$$eval('[data-corte]', (b) => b.map((x) => x.getAttribute('data-corte'))); let fallan = [];
for (const c of todos) { await pulsa(`[data-corte="${c}"]`); if (await p.evaluate(() => attrezzoProbador.visto.a) !== c) fallan.push(c); } ok(!fallan.length, `se ven los ${todos.length} cortes`, fallan.join());
await p.evaluate(() => { window.__baja = null; const c = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) window.__baja = this.download; else c.call(this); }; });
await p.click('#guardaFicha'); await ms(900); ok(await p.evaluate(() => window.__baja) === 'mi-idea-attrezzos.png', 'guardar la imagen descarga un PNG');
ok(await p.evaluate(() => document.cookie === '' && localStorage.length === 0 && sessionStorage.length === 0), 'no guarda nada en el navegador');
await p.evaluate(() => scrollTo(0, 0)); await ms(300);
ok(await p.evaluate(() => { attrezzoMechon.corta(300, 300); return attrezzoMechon.vivo(); }), 'la melena se corta'); 
await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await p.reload({ waitUntil: 'load' }); await ms(500);
ok(await p.evaluate(() => !attrezzoMechon.vivo() && document.getElementById('mechon').classList.contains('listo')), 'con «menos movimiento» la melena está quieta y se ve');
await pulsa('[data-corte="rizos"]'); ok(await p.evaluate(() => attrezzoProbador.visto.a === 'rizos' && attrezzoProbador.visto.tt === 1), 'con «menos movimiento» el corte cambia al instante');
for (const [w, h] of [[320, 640], [390, 844], [768, 1024], [1100, 700]]) { await p.setViewport({ width: w, height: h, isMobile: w < 760, hasTouch: w < 760 }); await p.reload({ waitUntil: 'load' }); await ms(250); const a = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth, document.documentElement.clientWidth]); ok(a[0] <= w && a[1] === w, `cabe a ${w} px`, a.join()); }
ok(!errores.length, 'sin errores', errores.slice(0, 3).join(' | '));
console.log(mal ? `\n${mal} fallos` : '\nProbador: todo bien'); setTimeout(() => process.exit(mal ? 1 : 0), 1500); nav.close().catch(() => {});
