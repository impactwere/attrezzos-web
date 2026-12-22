// Comprobaciones de posicionamiento en Google (SEO) de la web de Attrezzo'S, sin navegador y sin dependencias.
//   node pruebas/seo.mjs                                   modo propuesta (ahora): todo listo, pero con noindex
//   node pruebas/seo.mjs --oficial https://www.dominio.es/  el día que sea su web: indexable, con sitemap.xml y robots.txt
// Sale de seo.py de impactwere.com (robots, h1, canonical, og:url, título y descripción) y añade lo de un negocio local:
// datos estructurados que coinciden con lo que se ve (nombre, dirección, teléfono, horario, nota), vista previa al compartir,
// iconos, imagen principal sin carga diferida, peso de la página y enlaces con texto que dice adónde llevan.
import fs from 'node:fs';
import path from 'node:path';

const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const a = process.argv.slice(2), i = a.indexOf('--oficial');
const OFICIAL = i >= 0 ? a[i + 1].replace(/\/?$/, '/') : null;
const BASE = OFICIAL || 'https://impactwere.com/attrezzos-web/';
const fallos = [], bien = [];
const ok = (cond, texto, detalle = '') => { (cond ? bien : fallos).push(cond ? texto : `${texto}${detalle ? ` → ${detalle}` : ''}`); };

const h = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
const cabeza = h.slice(0, h.indexOf('</head>'));
const cuerpo = h.slice(h.indexOf('<body')).replace(/<script[\s\S]*?<\/script>/gi, '');
const texto = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const meta = (k) => { const m = cabeza.match(new RegExp(`<meta[^>]+(?:name|property)="${k}"[^>]+content="([^"]*)"`, 'i')); return m ? m[1].replace(/&#39;/g, "'").replace(/&amp;/g, '&') : null; };
const link = (rel) => { const m = cabeza.match(new RegExp(`<link[^>]+rel="${rel}"[^>]*href="([^"]*)"`, 'i')); return m ? m[1] : null; };
const existe = (url) => url && url.startsWith(BASE) && fs.existsSync(path.join(RAIZ, decodeURIComponent(url.slice(BASE.length))));
const visible = texto(cuerpo);

// ---------- 1. lo básico: idioma, título, descripción, h1, canónica ----------
ok(/<html lang="es">/.test(h), 'idioma de la página: español');
const titulo = texto((cabeza.match(/<title>([\s\S]*?)<\/title>/) || [, ''])[1]);
ok(titulo.length >= 30 && titulo.length <= 60, `título de 30 a 60 caracteres (${titulo.length})`, titulo);
ok(/Attrezzo'S/.test(titulo) && /Peluquería/i.test(titulo) && /Guadalajara/.test(titulo), 'el título dice nombre, «peluquería» y «Guadalajara»', titulo);
const desc = meta('description') || '';
ok(desc.length >= 70 && desc.length <= 160, `descripción de 70 a 160 caracteres (${desc.length})`, desc);
ok(/Attrezzo'S/.test(desc) && /peluquería/i.test(desc) && /Guadalajara/.test(desc) && /horario/i.test(desc), 'la descripción dice nombre, «peluquería», «Guadalajara» y qué hay (horario)', desc);
const h1 = cuerpo.match(/<h1[\s\S]*?<\/h1>/g) || [];
ok(h1.length === 1 && /Attrezzo/.test(texto(h1[0])), 'un solo h1, con el nombre del salón');
ok(/peluquería en guadalajara/i.test(visible.slice(0, 400)), '«Peluquería en Guadalajara» aparece al principio del texto visible');
const h2 = (cuerpo.match(/<h2[\s\S]*?<\/h2>/g) || []).map(texto);
ok(h2.length >= 4 && h2.every(Boolean), `títulos de sección (h2) con texto (${h2.length})`);
ok(link('canonical') === BASE, 'dirección canónica absoluta y en https', link('canonical'));
ok(meta('og:url') === BASE, 'og:url igual a la canónica', meta('og:url'));

// ---------- 2. propuesta u oficial ----------
const robots = meta('robots') || '';
if (!OFICIAL) {
  ok(/noindex/.test(robots), 'propuesta: lleva noindex (obligatorio por la rúbrica legal mientras no sea su web)');
  ok(/Propuesta de web de <strong>ImpactWere<\/strong>/.test(h), 'propuesta: aviso de que es una propuesta');
} else {
  ok(!/noindex|nofollow/.test(robots), 'oficial: sin noindex ni nofollow', robots);
  ok(!/aviso-propuesta/.test(h), 'oficial: sin el aviso de propuesta');
  const mapa = fs.existsSync(path.join(RAIZ, 'sitemap.xml')) ? fs.readFileSync(path.join(RAIZ, 'sitemap.xml'), 'utf8') : '';
  ok(mapa.includes(`<loc>${BASE}</loc>`) && /<lastmod>\d{4}-\d\d-\d\d<\/lastmod>/.test(mapa), 'oficial: sitemap.xml con la página y su fecha');
  const rob = fs.existsSync(path.join(RAIZ, 'robots.txt')) ? fs.readFileSync(path.join(RAIZ, 'robots.txt'), 'utf8') : '';
  ok(rob.includes(`Sitemap: ${BASE}sitemap.xml`) && !/Disallow:\s*\/\s*$/m.test(rob), 'oficial: robots.txt que deja entrar y apunta al sitemap');
}

// ---------- 3. vista previa al compartir (WhatsApp, redes) ----------
for (const k of ['og:type', 'og:locale', 'og:site_name', 'og:title', 'og:description', 'og:image:alt', 'twitter:card']) ok(meta(k), `tiene ${k}`);
ok(meta('twitter:card') === 'summary_large_image', 'tarjeta grande al compartir');
const img = meta('og:image');
ok(/\.(jpe?g|png)$/.test(img || '') && existe(img), 'og:image absoluta, en JPG o PNG y el archivo existe', img);
if (existe(img)) {
  const b = fs.readFileSync(path.join(RAIZ, img.slice(BASE.length)));
  let w = 0, al = 0;
  for (let p = 2; p < b.length - 9;) { if (b[p] !== 0xff) break; const t = b[p + 1], n = b.readUInt16BE(p + 2); if (t >= 0xc0 && t <= 0xc2) { al = b.readUInt16BE(p + 5); w = b.readUInt16BE(p + 7); break; } p += 2 + n; }
  ok(w === 1200 && al === 630, `la imagen al compartir mide 1200 × 630 (${w} × ${al})`);
  ok(meta('og:image:width') === '1200' && meta('og:image:height') === '630', 'og:image:width y og:image:height');
  ok(b.length < 300e3, `la imagen al compartir pesa menos de 300 KB (${Math.round(b.length / 1e3)} KB)`);
}

// ---------- 4. iconos ----------
ok(/<link rel="icon" href="[^"]+\.svg" type="image\/svg\+xml">/.test(cabeza), 'icono SVG');
const apple = link('apple-touch-icon');
ok(apple && fs.existsSync(path.join(RAIZ, apple)), 'icono para el móvil (apple-touch-icon)', apple);
const ico192 = (cabeza.match(/<link rel="icon" type="image\/png" sizes="192x192" href="([^"]+)"/) || [])[1];
ok(ico192 && fs.existsSync(path.join(RAIZ, ico192)), 'icono PNG de 192 px (Google lo usa en los resultados del móvil)');

// ---------- 5. datos estructurados (lo que Google entiende del negocio) ----------
let ld = null;
try { ld = JSON.parse((h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/) || [, 'null'])[1]); } catch (e) { ok(false, 'JSON-LD bien escrito', e.message); }
ok(ld && ld['@type'] === 'HairSalon', 'JSON-LD de tipo HairSalon (peluquería)');
if (ld) {
  ok(ld.name === "Attrezzo'S" && ld['@id'] === `${BASE}#negocio` && ld.url === BASE, 'nombre, @id y url del negocio');
  ok(/^https:\/\//.test(ld.image || '') && existe(ld.image), 'imagen del negocio absoluta', ld.image);
  const tels = [...new Set([...h.matchAll(/href="tel:([^"]+)"/g)].map((m) => m[1]))];
  ok(tels.length === 1 && tels[0] === ld.telephone, 'el teléfono del JSON-LD es el de todos los botones de llamar', `${ld.telephone} / ${tels}`);
  ok(visible.includes('949 20 21 68'), 'el teléfono se ve escrito en la página');
  const d = ld.address || {};
  ok(d.streetAddress === 'C. de Jorge Luis Borges, 16' && d.postalCode === '19004' && d.addressLocality === 'Guadalajara' && d.addressRegion === 'Guadalajara' && d.addressCountry === 'ES', 'dirección completa en el JSON-LD');
  ok(visible.includes('C. de Jorge Luis Borges, 16') && visible.includes('19004 Guadalajara'), 'la misma dirección se ve en la página');
  ok(ld.geo && Math.abs(ld.geo.latitude - 40.6296875) < 1e-6 && Math.abs(ld.geo.longitude + 3.1815648) < 1e-6, 'coordenadas del local (las de su ficha de Google)');
  ok(/^https:\/\/www\.google\.com\/maps\//.test(ld.hasMap || ''), 'enlace a su mapa (hasMap)');
  // Google no deja marcar una nota sacada de otra web (sus reseñas de Google): se enseña en la página, pero no va en el JSON-LD
  ok(!('aggregateRating' in ld), 'sin aggregateRating en el JSON-LD (la nota es de Google: marcarla va contra sus normas)');
  ok(visible.includes('4,6') && visible.includes('88 reseñas'), 'la nota de Google se ve en la página, con su enlace');
  const horas = (ld.openingHoursSpecification || []).flatMap((o) => [].concat(o.dayOfWeek).map((dia) => `${dia} ${o.opens}-${o.closes}`)).sort();
  const esperado = ['Monday', 'Tuesday', 'Wednesday', 'Thursday'].flatMap((x) => [`${x} 10:00-14:00`, `${x} 15:30-20:00`]).concat(['Friday 09:30-14:00', 'Friday 15:30-20:00', 'Saturday 09:00-13:30']).sort();
  ok(horas.join('|') === esperado.join('|'), 'horario del JSON-LD igual al de su ficha', horas.join(', '));
  ok(!('review' in ld) && !('priceRange' in ld), 'sin opiniones ni precios inventados en el JSON-LD');
}

// ---------- 6. imágenes, velocidad y peso ----------
const imgs = [...cuerpo.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
// la portada es texto y un canvas (la melena): si algún día vuelve a llevar foto, tiene que pedirse la primera
const enPortada = [...((cuerpo.match(/<section class="portada"[\s\S]*?<\/section>/) || [''])[0]).matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
ok(enPortada.every((x) => /fetchpriority="high"/.test(x) && !/loading="lazy"/.test(x)), 'si la portada lleva imagen, se pide la primera y sin esperar');
ok(imgs.filter((x) => !enPortada.includes(x)).every((x) => /loading="lazy"/.test(x)), 'el resto de imágenes se cargan al acercarse');
ok(imgs.every((x) => /\swidth="\d+"/.test(x) && /\sheight="\d+"/.test(x)), 'todas las imágenes con medidas (la página no salta)');
ok(imgs.every((x) => /\salt="/.test(x)), 'todas las imágenes con texto alternativo');
const pre = [...cabeza.matchAll(/<link rel="preload" href="([^"]+)" as="font" type="font\/woff2" crossorigin>/g)].map((m) => m[1]);
ok(pre.length >= 1 && pre.every((f) => fs.existsSync(path.join(RAIZ, f))), 'las letras principales se piden pronto (preload)', pre.join(', '));
ok(/font-display:\s*swap/.test(fs.readFileSync(path.join(RAIZ, 'fuentes-web', fs.readdirSync(path.join(RAIZ, 'fuentes-web')).find((f) => f.endsWith('.css'))), 'utf8')), 'el texto se ve mientras llegan las letras (font-display: swap)');
const locales = [...new Set([...h.matchAll(/(?:src|href)="((?:assets|css|js|fuentes-web)\/[^"#?]+)"/g)].map((m) => m[1]))];
const peso = Buffer.byteLength(h) + locales.reduce((n, f) => n + (fs.existsSync(path.join(RAIZ, f)) ? fs.statSync(path.join(RAIZ, f)).size : 0), 0);
ok(Buffer.byteLength(h) < 60e3, `HTML de menos de 60 KB (${Math.round(Buffer.byteLength(h) / 1e3)} KB)`);
ok(peso < 600e3, `toda la página pesa menos de 600 KB sin contar letras (${Math.round(peso / 1e3)} KB)`);

// ---------- 7. enlaces ----------
const enlaces = [...cuerpo.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map((m) => ({ attrs: m[1], txt: texto(m[2]) || ((m[1].match(/aria-label="([^"]+)"/) || [])[1] || '') }));
ok(enlaces.every((e) => e.txt && !/^(aquí|pincha|clic|click|más|ver más|leer más)$/i.test(e.txt)), 'cada enlace dice adónde lleva (nada de «aquí» o «ver más»)', enlaces.filter((e) => !e.txt).map((e) => e.attrs).join(' | '));
ok(enlaces.filter((e) => /target="_blank"/.test(e.attrs)).every((e) => /noopener/.test(e.attrs)), 'los enlaces a otra pestaña llevan noopener');

console.log(fallos.length ? fallos.map((x) => `✗ ${x}`).join('\n') : `Sin fallos de SEO (${OFICIAL ? 'modo oficial: ' + OFICIAL : 'modo propuesta, con noindex'}).`);
console.log(`\n${bien.length + fallos.length} comprobaciones · ${fallos.length} fallos`);
process.exit(fallos.length ? 1 : 0);
