// Comprobaciones de seguridad de la web (sin navegador y sin dependencias).
//   node pruebas/seguridad.mjs                      solo el código de esta carpeta
//   node pruebas/seguridad.mjs https://impactwere.com/attrezzos-web   además, la web publicada
// Sigue el Protocolo de seguridad de ImpactWere (Recursos_ImpactWere/Documentos/seguridad.md, capítulo «Seguridad de la web» y
// anexo A, nivel A/B): CSP mínima completa en cada página y sin ejecución de scripts en la página legal, enlaces aislados,
// claves buscadas en todo el historial, almacenamiento descrito en la privacidad y, con dirección, 404 propia y https del servidor.
// Mira también: que cada página lleve la política de seguridad (CSP) y la protección contra marcos ajenos; que ningún script,
// hoja de estilos o importmap venga de un servidor que no sea el nuestro (las letras también van en fonts/); que no haya claves en
// ningún archivo del repositorio; que lo interno (.md, .py, .mjs…) esté en el exclude de _config.yml para no publicarse;
// y, con una dirección, que lo interno dé 404, que las páginas y security.txt respondan y que http lleve a https.
// Sale con código 1 si hay fallos.
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const URL_WEB = (process.argv[2] || '').replace(/\/$/, '');
const fallos = []; const mal = (m) => fallos.push(m);
const avisos = []; const aviso = (m) => avisos.push(m);
const LEGALES = new Set(['privacidad.html']);   // páginas legales: no necesitan código, así que la CSP prohíbe todo script
// CSP mínima del protocolo (form-action: 'none' es aún más estricto que 'self' y vale, porque la web no tiene formularios)
const CSP_MINIMA = [/default-src 'self'/, /img-src 'self' data:/, /style-src 'self'/, /font-src 'self'/, /connect-src 'self'/, /frame-src 'none'/, /object-src 'none'/, /base-uri 'self'/, /form-action '(self|none)'/, /upgrade-insecure-requests/];
const HOSTS_PERMITIDOS = /^$/;   // ninguno: ni Google Fonts (enviaba la IP del visitante a Google; ahora van en fuentes-web/)

// ---------- 1. páginas: CSP, marcos y recursos de fuera ----------
const paginas = fs.readdirSync(RAIZ).filter((f) => f.endsWith('.html'));
for (const f of paginas) {
  const h = fs.readFileSync(path.join(RAIZ, f), 'utf8');
  if (/http-equiv="refresh"/i.test(h) && h.length < 3000) continue;           // contacto.html: solo redirige
  if (!/http-equiv="Content-Security-Policy"/i.test(h)) mal(`${f}: sin la política de seguridad (CSP) de partes/cabeza.html`);
  if (/@@[A-Z]+@@/.test(h)) mal(`${f}: tiene un dato sin rellenar (@@…@@)`);
  const csp = (h.match(/http-equiv="Content-Security-Policy" content="([^"]*)"/i) || [, ''])[1];
  for (const d of CSP_MINIMA) if (!d.test(csp)) mal(`${f}: a la CSP le falta ${d.source.replace(/\\/g, '')} (mínimo del protocolo de seguridad)`);
  if (/unsafe-inline|unsafe-eval|\*/.test(csp)) mal(`${f}: la CSP lleva 'unsafe-inline', 'unsafe-eval' o un comodín`);
  if (LEGALES.has(f)) {
    if (!/script-src 'none'/.test(csp)) mal(`${f}: es una página legal: su CSP debe llevar script-src 'none'`);
    if (/<script\b/i.test(h)) mal(`${f}: es una página legal y carga scripts`);
  } else {
    if (!/script-src 'self'/.test(csp)) mal(`${f}: la CSP debe llevar script-src 'self'`);
    if (!/<script src="js\/marco\.js"><\/script>/.test(h.slice(0, h.indexOf('</head>')))) mal(`${f}: sin js/marco.js en la cabeza (protección contra marcos ajenos)`);
  }
  if (!/<meta name="referrer" content="(strict-origin-when-cross-origin|no-referrer|same-origin|strict-origin)">/.test(h)) mal(`${f}: falta la política de referencia restrictiva (meta referrer)`);
  for (const m of h.matchAll(/<a\b[^>]*target="_blank"[^>]*>/gi)) if (!/rel="[^"]*noopener/.test(m[0])) mal(`${f}: enlace a otra pestaña sin rel="noopener": ${m[0].slice(0, 80)}`);
  if (!/name="robots" content="noindex/.test(h)) mal(`${f}: una propuesta lleva noindex`);
  for (const ancla of ['privacidad', 'cookies', 'aviso']) if (!h.includes(`https://impactwere.com/legal.html#${ancla}`)) mal(`${f}: falta el enlace a impactwere.com/legal.html#${ancla}`);
  if (!/Propuesta de web de <strong>ImpactWere<\/strong>/.test(h)) mal(`${f}: falta el aviso de propuesta de ImpactWere arriba`);
  if (/mapa\.webp/.test(h) && !/openstreetmap\.org\/copyright/.test(h)) mal(`${f}: el plano de OpenStreetMap necesita su atribución (ODbL)`);
  if (/fuentes-web\//.test(h) && !fs.existsSync(path.join(RAIZ, 'fuentes-web', 'OFL.txt'))) mal(`${f}: falta fuentes-web/OFL.txt (licencia de las letras)`);
  if (/<iframe/i.test(h) || !/frame-src 'none'/.test(h)) mal(`${f}: nada de Google incrustado (el mapa es un plano propio que enlaza a Google Maps; CSP con frame-src 'none')`);
  if (/\sstyle="/i.test(h) || /<script>(?!\s*$)/i.test(h)) mal(`${f}: estilo o script en línea (la CSP solo deja los de la propia web)`);
  for (const m of h.matchAll(/<script\b[^>]*\bsrc="(https?:[^"]+)"/gi)) if (!HOSTS_PERMITIDOS.test(m[1])) mal(`${f}: script de fuera: ${m[1]}`);
  for (const m of h.matchAll(/<link\b[^>]*rel="(?:stylesheet|modulepreload|preload)"[^>]*href="(https?:[^"]+)"/gi)) if (!HOSTS_PERMITIDOS.test(m[1])) mal(`${f}: recurso de fuera: ${m[1]}`);
  for (const m of h.matchAll(/<script type="importmap">([\s\S]*?)<\/script>/gi)) if (/https?:\/\//.test(m[1])) mal(`${f}: el importmap carga de fuera (usa vendor/)`);
}

// ---------- 2. scripts propios: nada importado de otro servidor ----------
const listaGit = execSync('git ls-files', { cwd: RAIZ, encoding: 'utf8' }).split('\n').filter(Boolean);
for (const f of listaGit.filter((x) => /^js\/.*\.js$/.test(x))) {
  const s = fs.readFileSync(path.join(RAIZ, f), 'utf8');
  if (/\bimport\s*(?:[\w{}*\s,]+from\s*)?\(?\s*['"]https?:\/\//.test(s)) mal(`${f}: importa código de otro servidor`);
}

// ---------- 2b. ninguna página (tampoco tiendas ni propuestas) carga letras de Google ----------
for (const f of listaGit.filter((x) => /\.(html|css|py)$/.test(x))) {
  const s = fs.readFileSync(path.join(RAIZ, f), 'utf8');
  if (/fonts\.googleapis\.com\/css|fonts\.gstatic\.com\/s\/|rel="preconnect" href="https:\/\/fonts\./.test(s)) mal(`${f}: carga letras de Google Fonts (sírvelas desde fuentes-web/ con fuentes_locales.py)`);
}

// ---------- 3. claves en el repositorio ----------
const CLAVES = /(sk-ant-[A-Za-z0-9_-]{10,}|sk_live_[A-Za-z0-9]{10,}|rk_live_|whsec_[A-Za-z0-9]{10,}|AIza[0-9A-Za-z_-]{30,}|gh[pousr]_[A-Za-z0-9]{30,}|EAA[A-Za-z0-9]{40,}|AKIA[0-9A-Z]{16}|SG\.[A-Za-z0-9_-]{20,}\.|-----BEGIN [A-Z ]*PRIVATE KEY)/;
for (const f of listaGit.filter((x) => /\.(js|mjs|cjs|html|json|md|py|txt|yml|yaml|env|sh|css)$/.test(x) && !/^vendor\/|\.min\.js$|^pruebas\/seguridad\.mjs$/.test(x))) {   // esta prueba lleva los patrones dentro
  let s; try { s = fs.readFileSync(path.join(RAIZ, f), 'utf8'); } catch { continue; }
  const m = s.match(CLAVES); if (m) mal(`${f}: parece una clave (${m[0].slice(0, 12)}…)`);
}
if (listaGit.some((x) => /(^|\/)\.env($|\.)/.test(x))) mal('hay un .env en el repositorio');
// en todo el historial, no solo en lo de hoy (una clave borrada sigue en los commits viejos y se da por comprometida)
{
  const hist = execSync("git log -p --all --no-color -- . \":(exclude)pruebas/seguridad.mjs\" \":(exclude)vendor\"", { cwd: RAIZ, encoding: 'utf8', maxBuffer: 1 << 30 });
  const m = hist.match(CLAVES); if (m) mal(`el historial de git tiene algo que parece una clave (${m[0].slice(0, 12)}…): revócala y cámbiala`);
  let hayGitleaks = true; try { execSync('gitleaks version', { stdio: 'pipe' }); } catch { hayGitleaks = false; }
  if (!hayGitleaks) aviso('gitleaks no está instalado: el protocolo lo pide antes de publicar (la búsqueda de arriba no lo sustituye)');
  else try { execSync('gitleaks git --no-banner --redact .', { cwd: RAIZ, stdio: 'pipe' }); } catch { mal('gitleaks encuentra posibles secretos: gitleaks git --redact .'); }
}

// ---------- 3b. lo que se guarda en el navegador figura en la privacidad ----------
{
  const js = listaGit.filter((x) => /^js\/.*\.js$/.test(x)).map((x) => fs.readFileSync(path.join(RAIZ, x), 'utf8')).join('\n');
  const priv = fs.existsSync(path.join(RAIZ, 'privacidad.html')) ? fs.readFileSync(path.join(RAIZ, 'privacidad.html'), 'utf8') : '';
  for (const [api, nombre] of [['localStorage', 'almacenamiento local'], ['sessionStorage', 'almacenamiento de sesión'], ['document.cookie', 'cookies'], ['indexedDB', 'base de datos del navegador']]) {
    if (js.includes(api) && !/<table/i.test(priv)) mal(`js/ usa ${api} (${nombre}) y privacidad.html no tiene la tabla de lo que se guarda (nombre, finalidad y duración)`);
  }
  if (!priv) mal('falta privacidad.html (aviso legal, privacidad y lo que guarda el navegador)');
}

// ---------- 3c. librerías publicadas que no se usan (el protocolo pide quitarlas) ----------
{   // cada archivo de vendor/ tiene que estar enlazado desde alguna página, script o estilo propio
  const propio = listaGit.filter((x) => /\.(html|js|css)$/.test(x) && !x.startsWith('vendor/')).map((x) => fs.readFileSync(path.join(RAIZ, x), 'utf8')).join('\n');
  for (const v of listaGit.filter((x) => x.startsWith('vendor/') && !/LICENSE|\.txt$/.test(x))) if (!propio.includes(path.basename(v))) aviso(`${v} se publica y nada lo usa: quitarlo`);
}

// ---------- 4. lo interno no se publica ----------
const cfg = fs.existsSync(path.join(RAIZ, '_config.yml')) ? fs.readFileSync(path.join(RAIZ, '_config.yml'), 'utf8') : '';
const excluidos = [...cfg.matchAll(/^ {2}- (.+)$/gm)].map((m) => m[1].trim());
for (const f of listaGit.filter((x) => /\.(md|py|mjs|cjs|sh)$/.test(x) && !/^js\//.test(x))) {
  if (!excluidos.some((e) => f === e || f.startsWith(e.replace(/\/?$/, '/')))) mal(`${f}: es interno y se publicaría (añádelo al exclude de _config.yml)`);
}
// security.txt: lo da impactwere.com (esta web se publica en su dominio, impactwere.com/attrezzos-web/)

// ---------- 5. la web publicada ----------
if (URL_WEB) {
  const pide = async (u, opc = {}) => { try { return await fetch(u, { redirect: 'manual', ...opc }); } catch (e) { return { status: 0, error: e.message, text: async () => '' }; } };
  for (const f of ['CLAUDE.md', 'README.md', 'DESIGN.md', '_config.yml', '.gitignore', '.env', 'pruebas/revisar.mjs', 'pruebas/servidor.py', '.git/config', '.git/HEAD']) {
    const r = await pide(`${URL_WEB}/${f}`); if (r.status !== 404) mal(`${URL_WEB}/${f}: responde ${r.status} (debería dar 404)`);
  }
  for (const f of paginas.filter((x) => x !== '404.html').map((x) => (x === 'index.html' ? '' : x))) {
    const r = await pide(`${URL_WEB}/${f}`); const h = await r.text();
    if (r.status !== 200) mal(`${URL_WEB}/${f}: responde ${r.status}`);
    else if (!/Content-Security-Policy/.test(h)) mal(`${URL_WEB}/${f}: publicada sin CSP`);
  }
  {   // una dirección inexistente enseña la página de error propia
    const r = await pide(`${URL_WEB}/no-existe-${Date.now()}.html`); const h = await r.text();
    const propia = fs.existsSync(path.join(RAIZ, '404.html')) ? (fs.readFileSync(path.join(RAIZ, '404.html'), 'utf8').match(/<title>([^<]+)<\/title>/) || [])[1] : null;
    if (r.status !== 404) mal(`una dirección inexistente responde ${r.status} (debería ser 404)`);
    else if (propia && !h.includes(propia)) aviso('una dirección inexistente da 404, pero no con la 404.html de esta web (en una carpeta de proyecto, GitHub enseña la del dominio)');
  }
  if (URL_WEB.startsWith('https://')) {
    const r = await pide(URL_WEB.replace('https://', 'http://') + '/');
    // GitHub Pages solo redirige la raíz del dominio; en una carpeta de proyecto lo hace js/marco.js (se comprueba que se sirve)
    const redirige = r.status >= 300 && r.status < 400 && /^https:/.test(r.headers.get('location') || '');
    const marco = redirige ? '' : await (await pide(`${URL_WEB}/js/marco.js`)).text();
    if (!redirige && !/location\.protocol === 'http:'[\s\S]*location\.replace\('https:\/\//.test(marco)) mal('http:// no redirige a https:// (ni el servidor ni js/marco.js)');
    for (const f of paginas.filter((x) => LEGALES.has(x))) {   // las legales no tienen script: el https lo tiene que forzar el servidor
      const rl = await pide(`${URL_WEB.replace('https://', 'http://')}/${f}`);
      if (!(rl.status >= 300 && rl.status < 400 && /^https:/.test(rl.headers.get('location') || ''))) mal(`http://…/${f} no redirige a https:// desde el servidor`);
    }
  }
}

if (avisos.length) console.log(avisos.map((m) => `aviso: ${m}`).join('\n'));
console.log(fallos.length ? fallos.map((m) => `✗ ${m}`).join('\n') : 'Sin fallos de seguridad.');
console.log(`\n${paginas.length} páginas · ${listaGit.length} archivos revisados${URL_WEB ? ` · web: ${URL_WEB}` : ''} · ${fallos.length} fallos`);
process.exit(fallos.length ? 1 : 0);
