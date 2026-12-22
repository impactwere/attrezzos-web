// Recorridos de visitantes de la web de Attrezzo'S (sale de los recorridos de impactwere.com, con sus personas cambiadas).
// Cada persona entra con un objetivo y un aparato, hace lo que haría alguien de verdad y se comprueba con datos que lo consigue.
//   CHROME=<chrome.exe> node pruebas/recorridos.mjs http://127.0.0.1:8801 [--solo rosa,teclado] [--fotos carpeta]
// Nada sale a internet: barrido.mjs corta todo lo que no es la propia web (también el mapa de Google, que solo se pide al pulsar).
import fs from 'node:fs';
import path from 'node:path';
import { navegador, pestana, espera } from './barrido.mjs';

const a = process.argv.slice(2), opcion = (n) => { const i = a.indexOf(`--${n}`); return i < 0 ? null : a[i + 1]; };
const base = (a.find((x) => /^https?:/.test(x)) || 'http://127.0.0.1:8801').replace(/\/$/, '');
const solo = opcion('solo')?.split(','), fotos = opcion('fotos'); if (fotos) fs.mkdirSync(fotos, { recursive: true });
const TEL = 'tel:+34949202168';
const resultados = [];
let actual = null;
const ok = (cond, texto, detalle = '') => { actual.pasos.push({ bien: !!cond, texto }); console.log(`  ${cond ? '✓' : '✗'} ${texto}${cond || !detalle ? '' : ` → ${String(detalle).slice(0, 200)}`}`); return !!cond; };
const abre = async (p, extra = '') => { await p.goto(`${base}/${extra}`, { waitUntil: 'load', timeout: 30000 }); await espera(900); };
const seVe = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && +c.opacity > 0.05 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; }, sel);
const toca = async (p, sel) => { const e = await p.$(sel); if (!e) return false; await e.evaluate((x) => x.scrollIntoView({ block: 'center', behavior: 'instant' })); await espera(300); const tactil = (await p.viewport()).hasTouch; try { if (tactil) await e.tap(); else await e.click(); } catch { await e.evaluate((x) => x.click()); } await espera(400); return true; };
const foto = async (p, nombre) => { if (fotos) await p.screenshot({ path: path.join(fotos, `${actual.id}-${nombre}.jpg`), type: 'jpeg', quality: 72, fullPage: nombre.startsWith('entera') }); };
// en móvil se compara con screen.width (W0064); en escritorio sin pantalla Chrome dice que screen.width es 800, así que ahí vale innerWidth
const cabe = (p) => p.evaluate(() => { const w = document.documentElement.scrollWidth; return w <= innerWidth + 1 && (screen.width < innerWidth || w <= screen.width); });

const PERSONAS = {
  // ---------------------------------------------------------------------------------------------
  rosa: ['Rosa quiere cita: abre la web en el móvil y llama', async (b) => {
    const p = await pestana(b, { ancho: 390, alto: 844 });
    await abre(p);
    ok(await seVe(p, '.aviso-propuesta'), 'lo primero que ve es el aviso de que es una propuesta de ImpactWere');
    ok(await seVe(p, 'h1') && /Attrezzo/.test(await p.$eval('h1', (e) => e.textContent)), 've el nombre del salón sin bajar');
    ok(await seVe(p, '.barra-movil a.principal'), 'tiene el botón de llamar fijo abajo');
    ok(await p.$eval('.barra-movil a.principal', (e) => e.getAttribute('href')) === TEL, 'el botón llama al 949 20 21 68');
    ok(await p.evaluate(() => { const r = document.querySelector('.barra-movil a.principal').getBoundingClientRect(); return r.height >= 44 && r.width >= 44; }), 'el botón de llamar es fácil de pulsar (44 px o más)');
    ok(await seVe(p, '#estado') && /(Abierto|Cerrado) ahora/.test(await p.$eval('#estadoTxt', (e) => e.textContent)), 've si está abierto ahora', await p.$eval('#estadoTxt', (e) => e.textContent).catch(() => ''));
    ok(await cabe(p), 'nada se sale a lo ancho');
    await foto(p, 'portada');
    const tels = await p.$$eval('a[href^="tel:"]', (l) => [...new Set(l.map((x) => x.getAttribute('href')))]);
    ok(tels.length === 1 && tels[0] === TEL, 'todos los enlaces de teléfono van al mismo número', tels.join(', '));
    ok(!p.errores.length, 'sin errores de JavaScript', p.errores.join(' | '));
    await p.close();
  }],
  // ---------------------------------------------------------------------------------------------
  javier: ['Javier mira desde el portátil a qué hora abren el sábado y las opiniones', async (b) => {
    const p = await pestana(b, { ancho: 1366, alto: 768 });
    await abre(p);
    await toca(p, '.nav a[href="#horario"]'); await espera(500);
    for (let y = -1, i = 0; i < 20; i++) { const n = await p.evaluate(() => scrollY); if (n === y) break; y = n; await espera(250); } // hasta que el desplazamiento suave termine
    ok(await seVe(p, '#tablaHorario'), 'el menú le lleva al horario');
    const filas = await p.$$eval('#tablaHorario tr', (l) => l.map((t) => t.innerText.replace(/\s+/g, ' ').trim()));
    const esperado = ['Lunes 10:00–14:00 · 15:30–20:00', 'Martes 10:00–14:00 · 15:30–20:00', 'Miércoles 10:00–14:00 · 15:30–20:00', 'Jueves 10:00–14:00 · 15:30–20:00', 'Viernes 9:30–14:00 · 15:30–20:00', 'Sábado 9:00–13:30', 'Domingo Cerrado'];
    ok(filas.map((f) => f.replace(/\s?HOY/i, '')).join('|') === esperado.join('|'), 'el horario es el de su ficha de Google', filas.join(' | '));
    ok(await p.$$eval('#tablaHorario tr.hoy', (l) => l.length) === 1, 'el día de hoy está marcado');
    const ld = JSON.parse(await p.$eval('script[type="application/ld+json"]', (e) => e.textContent));
    ok(ld.telephone === '+34949202168' && ld.address.postalCode === '19004' && !ld.aggregateRating, 'los datos para Google (JSON-LD) coinciden con los de la página y no marcan la nota de Google');
    await toca(p, '.nav a[href="#opiniones"]'); await espera(900);
    ok(/4,6/.test(await p.$eval('#t-opiniones', (e) => e.textContent)) && /88 reseñas/.test(await p.$eval('#opiniones', (e) => e.textContent)), 've la nota 4,6 y las 88 reseñas');
    const enlace = await p.$eval('#opiniones a.btn', (e) => ({ href: e.href, target: e.target, rel: e.rel }));
    ok(/^https:\/\/www\.google\.com\/maps\//.test(enlace.href) && enlace.target === '_blank' && /noopener/.test(enlace.rel), 'el botón de reseñas abre Google Maps en otra pestaña');
    ok(!(await p.$('blockquote, .testimonio, .resena')), 'no hay opiniones inventadas en la página');
    await foto(p, 'entera-escritorio');
    ok(!p.errores.length, 'sin errores de JavaScript', p.errores.join(' | '));
    await p.close();
  }],
  // ---------------------------------------------------------------------------------------------
  horas: ['El cartel de «abierto ahora» acierta en todos los casos (horario de Guadalajara)', async (b) => {
    const p = await pestana(b, { ancho: 1366, alto: 768 });
    await abre(p);
    const m = (h, mi = 0) => h * 60 + mi;
    const casos = [
      [{ dia: 1, min: m(9, 59) }, 'Cerrado ahora · abre hoy a las 10:00'],
      [{ dia: 1, min: m(10) }, 'Abierto ahora · hasta las 14:00'],
      [{ dia: 1, min: m(14) }, 'Cerrado ahora · abre hoy a las 15:30'],
      [{ dia: 4, min: m(19, 59) }, 'Abierto ahora · hasta las 20:00'],
      [{ dia: 4, min: m(20) }, 'Cerrado ahora · abre mañana a las 9:30'],
      [{ dia: 5, min: m(9, 30) }, 'Abierto ahora · hasta las 14:00'],
      [{ dia: 5, min: m(21) }, 'Cerrado ahora · abre mañana a las 9:00'],
      [{ dia: 6, min: m(13, 29) }, 'Abierto ahora · hasta las 13:30'],
      [{ dia: 6, min: m(13, 30) }, 'Cerrado ahora · abre el lunes a las 10:00'],
      [{ dia: 0, min: m(12) }, 'Cerrado ahora · abre mañana a las 10:00'],
    ];
    for (const [ahora, esperado] of casos) {
      const r = await p.evaluate((x) => window.attrezzoEstado(x).texto, ahora);
      ok(r === esperado, `día ${ahora.dia} a las ${Math.floor(ahora.min / 60)}:${String(ahora.min % 60).padStart(2, '0')} → «${esperado}»`, r);
    }
    await p.close();
  }],
  // ---------------------------------------------------------------------------------------------
  mapa: ['Ana quiere ver dónde está: ve el plano al momento y, al pulsarlo, se le abre Google Maps', async (b) => {
    const p = await pestana(b, { ancho: 390, alto: 844 });
    await abre(p);
    await p.evaluate(() => document.getElementById('donde').scrollIntoView({ behavior: 'instant' })); await espera(700);
    ok(!p.fuera.some((u) => /google/.test(u)), 'al bajar hasta «Dónde estamos» no se ha pedido nada a Google', p.fuera.join(' | '));
    ok(!(await p.$('iframe')), 'no hay ningún mapa incrustado');
    await p.evaluate(() => document.getElementById('mapa').scrollIntoView({ block: 'center', behavior: 'instant' })); await espera(500);
    ok(await seVe(p, '.mapa-enlace img') && await p.$eval('.mapa-enlace img', (i) => i.complete && i.naturalWidth === 1200), 've el plano de la zona nada más llegar (imagen de la propia web)');
    ok(await seVe(p, '.mapa-pin') && await seVe(p, '.mapa-abrir'), 've el marcador del salón y «Abrir en Google Maps»');
    ok(await p.evaluate(() => { const i = document.querySelector('.mapa-enlace img').getBoundingClientRect(), pin = document.querySelector('.mapa-pin').getBoundingClientRect(); return Math.abs((pin.left + pin.right) / 2 - (i.left + i.right) / 2) < 2 && Math.abs(pin.bottom - (i.top + i.bottom) / 2) < 3; }), 'la punta del marcador cae en el centro del plano (las coordenadas del local)');
    ok(/OpenStreetMap/.test(await p.$eval('#mapa figcaption', (e) => e.textContent)), 'el plano cita a OpenStreetMap (licencia ODbL)');
    const enlace = await p.$eval('.mapa-enlace', (a) => ({ href: a.href, target: a.target, rel: a.rel, nombre: a.getAttribute('aria-label') }));
    ok(/^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=Attrezzo%27S%20peluquer%C3%ADa%2C%20Calle%20de%20Jorge%20Luis%20Borges%2016%2C%2019004%20Guadalajara$/.test(enlace.href), 'el plano enlaza a la ficha del salón en Google Maps', enlace.href);
    ok(enlace.target === '_blank' && /noopener/.test(enlace.rel) && /Google Maps/.test(enlace.nombre || ''), 'se abre en otra pestaña y dice adónde lleva');
    // no se pulsa de verdad (abriría Google desde la prueba): se mira que todo el plano, el marcador y el botón son el enlace
    ok(await p.evaluate(() => { const r = document.querySelector('.mapa-enlace img').getBoundingClientRect(), a = document.querySelector('.mapa-enlace'); return [[.5, .5], [.1, .15], [.9, .85], [.5, .3]].every(([x, y]) => a.contains(document.elementFromPoint(r.left + r.width * x, r.top + r.height * y))); }), 'pulse donde pulse en el plano, abre Google Maps');
    ok(await p.evaluate(() => document.cookie === '' && localStorage.length === 0 && sessionStorage.length === 0), 'la página no guarda cookies ni nada en el navegador');
    const llegar = await p.$eval('.visita-acc a.btn-acento', (e) => e.href);
    ok(/destination=Calle%20de%20Jorge%20Luis%20Borges%2016%2C%2019004%20Guadalajara/.test(llegar), '«Cómo llegar» lleva a la dirección exacta');
    ok(await cabe(p), 'nada se sale a lo ancho');
    await foto(p, 'mapa');
    await p.close();
  }],
  // ---------------------------------------------------------------------------------------------
  aviso: ['Marcos quiere saber quién hace la página y qué cookies usa', async (b) => {
    const p = await pestana(b, { ancho: 390, alto: 844 });
    await abre(p, '#esta-pagina'); await espera(500);
    ok(await p.$eval('#esta-pagina', (d) => d.open), 'con el enlace #esta-pagina se abre «Sobre esta página»');
    const t = await p.$eval('#esta-pagina', (d) => d.innerText);
    ok(/no usa cookies/.test(t) && /Google/.test(t) && /OpenStreetMap/.test(t) && /Open Font License/.test(t) && /Última actualización/.test(t), 'explica cookies, terceros, plano, letras y fecha');
    const r = await fetch(`${base}/fuentes-web/OFL.txt`);
    ok(r.ok && /SIL Open Font License/.test(await r.text()), 'la licencia de las letras se sirve con ellas');
    ok(await cabe(p), 'nada se sale a lo ancho');
    await p.close();
  }],
  // ---------------------------------------------------------------------------------------------
  estrecho: ['Pantallas difíciles: 320 de ancho, móvil tumbado, letra grande y sin JavaScript', async (b) => {
    for (const [ancho, alto] of [[320, 640], [360, 700], [844, 390], [768, 1024]]) {
      const p = await pestana(b, { ancho, alto, tactil: true });
      await abre(p);
      ok(await cabe(p), `${ancho}×${alto}: nada se sale a lo ancho`);
      ok(await p.evaluate(() => { const t = document.querySelector('#tablaHorario'); return t.getBoundingClientRect().right <= innerWidth + 1; }), `${ancho}×${alto}: la tabla del horario cabe`);
      await foto(p, `${ancho}x${alto}`);
      await p.close();
    }
    const p = await pestana(b, { ancho: 390, alto: 844 });
    await abre(p);
    await p.evaluate(() => { document.documentElement.style.fontSize = '200%'; }); await espera(300);
    ok(await cabe(p), 'con la letra al 200 % nada se sale a lo ancho');
    await p.close();
    const s = await pestana(b, { ancho: 390, alto: 844, sinJs: true });
    await abre(s);
    ok(await seVe(s, 'h1') && await s.$eval('#tablaHorario', (t) => /Sábado/.test(t.textContent)), 'sin JavaScript se ven el nombre y el horario');
    ok(await s.$eval('#estado', (e) => e.hidden), 'sin JavaScript no sale un «abierto ahora» vacío');
    await s.close();
  }],
  // ---------------------------------------------------------------------------------------------
  calma: ['Movimiento reducido: todo se ve en su sitio sin animaciones', async (b) => {
    const p = await pestana(b, { ancho: 1366, alto: 768, movimientoReducido: true });
    await abre(p);
    ok(await p.evaluate(() => [...document.querySelectorAll('h1, h2, .btn, img')].every((e) => +getComputedStyle(e).opacity === 1)), 'títulos, botones e imágenes se ven del todo');
    await p.close();
  }],
  // ---------------------------------------------------------------------------------------------
  todo: ['Quien toca todo: pulsa cada enlace interno y cada botón sin romper nada', async (b) => {
    for (const ancho of [390, 1366]) {
      const p = await pestana(b, { ancho, alto: ancho < 700 ? 844 : 768 });
      await abre(p);
      const anclas = await p.$$eval('a[href^="#"]', (l) => l.map((x) => x.getAttribute('href')));
      for (const h of anclas) ok(await p.$(h === '#contenido' ? '#contenido' : h) !== null, `${ancho}: el enlace ${h} lleva a algún sitio`);
      for (const sel of ['.nav a[href="#salon"]', '.nav a[href="#donde"]', '.logo']) { if (await seVe(p, sel) || ancho < 700) await toca(p, sel); }
      ok(!p.errores.length && await cabe(p), `${ancho}: todo pulsado sin errores`, p.errores.join(' | '));
      await p.close();
    }
  }],
};

const b = await navegador();
for (const [id, [titulo, hace]] of Object.entries(PERSONAS)) {
  if (solo && !solo.includes(id)) continue;
  actual = { id, titulo, pasos: [] }; resultados.push(actual);
  console.log(`\n${titulo}`);
  try { await hace(b); } catch (e) { ok(false, 'el recorrido se ha interrumpido', e.message); for (const x of await b.pages()) if (x.url() !== 'about:blank') await x.close().catch(() => {}); }
}
const mal = resultados.flatMap((r) => r.pasos.filter((x) => !x.bien).map((x) => `${r.id}: ${x.texto}`));
console.log(`\n${resultados.length} personas · ${resultados.reduce((n, r) => n + r.pasos.length, 0)} comprobaciones · ${mal.length} fallos`);
await Promise.race([b.close(), espera(5000)]);
process.exit(mal.length ? 1 : 0);
