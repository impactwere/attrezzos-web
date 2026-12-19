/* Attrezzo'S · maniquí en 3D del probador de cortes.
   Se carga solo cuando el probador se acerca a la pantalla. Usa three.js (vendor/three, licencia MIT) y los modelos de
   assets/probador/3d/ que aparecen en modelos.json; los cortes que no tienen modelo siguen con su foto.
   Un modelo trae su textura (TRELLIS: se tiñe solo el pelo) o tres materiales por nombre: «pelo», «ceramica» y «madera».
   No usa la cámara, no envía nada y no guarda nada. */
import * as THREE from '../vendor/three/three.module.min.js';
import { GLTFLoader } from '../vendor/three/GLTFLoader.js';
import { OrbitControls } from '../vendor/three/OrbitControls.js';

const marco = document.getElementById('probadorFoto');
const lienzo = document.getElementById('probador3d');
const mandos = document.getElementById('visorMandos');
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Colores del pelo en 3D (sRGB): los mismos tonos que las fotos de colores.py
const TONOS = { castano: '#5b3723', negro: '#1f1915', cobrizo: '#9b4522', miel: '#b98b51', ceniza: '#8e867c' };

async function arranca() {
  if (!marco || !lienzo) return;
  let lista = [];
  try { lista = await (await fetch('assets/probador/3d/modelos.json', { cache: 'no-cache' })).json(); } catch (_) { return; }
  if (!Array.isArray(lista) || !lista.length) return;
  const disponibles = new Set(lista);

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'low-power' }); } catch (_) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(26, 1, 0.05, 20);
  camara.position.set(0, 0.62, 2.75);

  escena.add(new THREE.HemisphereLight(0xfff3e4, 0x7a5c44, 1.3));
  const clave = new THREE.DirectionalLight(0xffe2c4, 2.3); clave.position.set(-1.6, 2.2, 2.0); escena.add(clave);
  const contra = new THREE.DirectionalLight(0xfff6ea, 1.3); contra.position.set(1.8, 1.6, -2.2); escena.add(contra);
  const relleno = new THREE.DirectionalLight(0xffffff, 0.45); relleno.position.set(2, 0.6, 2); escena.add(relleno);

  // Sombra de contacto suave bajo la base (un degradado dibujado en un canvas)
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); const rg = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  rg.addColorStop(0, 'rgba(60,40,25,.45)'); rg.addColorStop(1, 'rgba(60,40,25,0)'); g.fillStyle = rg; g.fillRect(0, 0, 128, 128);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.002; escena.add(sombra);

  const pivote = new THREE.Group(); pivote.rotation.y = Math.PI; escena.add(pivote); // los modelos miran hacia -Z: de frente a la cámara

  const controles = new OrbitControls(camara, lienzo);
  controles.target.set(0, 0.52, 0);
  controles.enableZoom = false; controles.enablePan = false; controles.enableDamping = true; controles.dampingFactor = 0.08;
  controles.minPolarAngle = Math.PI * 0.32; controles.maxPolarAngle = Math.PI * 0.56;
  controles.update();

  const mats = {
    pelo: new THREE.MeshPhysicalMaterial({ color: TONOS.castano, roughness: 0.5, sheen: 0.6, sheenRoughness: 0.45, sheenColor: new THREE.Color('#f2d2b0') }),
    ceramica: new THREE.MeshPhysicalMaterial({ color: '#ece3d6', roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: 0.3 }),
    madera: new THREE.MeshStandardMaterial({ color: '#5a3320', roughness: 0.55 }),
  };
  const colorDestino = new THREE.Color(TONOS.castano);

  const cargador = new GLTFLoader();
  const cache = new Map();
  let actual = null, pedido = 0, ultimoToque = 0, giroExtra = 0;

  // Modelos con su textura real (TRELLIS): se conserva la foto del maniquí y solo se tiñe lo oscuro por encima de la base (el pelo)
  const uTono = { value: new THREE.Color(TONOS.castano) };
  function conTextura(mapa) {
    const m = new THREE.MeshPhysicalMaterial({ map: mapa, roughness: 0.52, sheen: 0.4, sheenRoughness: 0.5, sheenColor: new THREE.Color('#f2d2b0') });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTono = uTono;
      sh.vertexShader = 'varying float vAlto;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vAlto = position.y;');
      sh.fragmentShader = 'uniform vec3 uTono;\nvarying float vAlto;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  {
    vec3 c = diffuseColor.rgb;
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    float s = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
    float calido = (c.r - c.b) / max(c.r, 0.0001);
    float m = smoothstep(0.3, 0.42, calido);
    m *= smoothstep(0.085, 0.11, vAlto);
    float ref = dot(vec3(0.105, 0.039, 0.016), vec3(0.2126, 0.7152, 0.0722));
    vec3 t = clamp(uTono * pow(l / ref, 0.55), 0.0, 1.0);
    diffuseColor.rgb = mix(c, t, m);
  }`);
    };
    return m;
  }

  function prepara(raiz) {
    raiz.traverse((o) => {
      if (!o.isMesh) return;
      if (o.material && o.material.map) { o.material = conTextura(o.material.map); raiz.userData.textura = true; return; }
      const n = (o.material && o.material.name || '').toLowerCase();
      o.material = n.includes('pelo') ? mats.pelo : n.includes('madera') ? mats.madera : mats.ceramica;
    });
    return raiz;
  }

  async function muestra(corte, tono, nombre, color) {
    if (TONOS[tono]) colorDestino.set(TONOS[tono]);
    if (!disponibles.has(corte)) { marco.classList.remove('en-3d'); lienzo.hidden = true; mandos.hidden = true; return; }
    const yo = ++pedido;
    let raiz = cache.get(corte);
    if (!raiz) {
      try { raiz = prepara((await cargador.loadAsync(`assets/probador/3d/${corte}.gltf`)).scene); } catch (_) { return; }
      // los de TRELLIS ya miran a la cámara (el pivote está girado para los de materiales por nombre)
      if (raiz.userData.textura) { raiz.rotation.y = Math.PI; raiz.scale.setScalar(0.92); }
      cache.set(corte, raiz);
    }
    if (yo !== pedido) return;
    if (actual) pivote.remove(actual);
    if (actual !== raiz) { pivote.rotation.y = Math.PI; giroExtra = 0; ultimoToque = performance.now(); }
    actual = raiz; pivote.add(raiz);
    lienzo.hidden = false; mandos.hidden = false; marco.classList.add('en-3d');
    lienzo.setAttribute('aria-label', `Maniquí en 3D peinado: ${(nombre || corte).toLowerCase()}, color ${(color || tono).toLowerCase()}. Arrastra para girarlo.`);
    pinta();
  }

  function tamano() {
    const r = lienzo.getBoundingClientRect();
    if (!r.width || !r.height) return;
    renderer.setSize(r.width, r.height, false);
    camara.aspect = r.width / r.height;
    // que quepa entero tanto en vertical como en horizontal
    camara.position.z = camara.aspect < 0.75 ? 2.75 / Math.max(camara.aspect / 0.75, 0.62) : 2.75;
    camara.updateProjectionMatrix();
  }

  let visible = false, bucle = 0;
  function pinta() { if (!bucle) bucle = requestAnimationFrame(cuadro); }
  function cuadro(t) {
    bucle = 0;
    if (!visible || lienzo.hidden) return;
    mats.pelo.color.lerp(colorDestino, 0.12); uTono.value.lerp(colorDestino, 0.12);
    if (giroExtra) { const paso = giroExtra * 0.14; pivote.rotation.y += paso; giroExtra -= paso; if (Math.abs(giroExtra) < 0.002) giroExtra = 0; }
    if (!quieto && t - ultimoToque > 3500) pivote.rotation.y += 0.0035;
    controles.update();
    renderer.render(escena, camara);
    pinta();
  }

  controles.addEventListener('start', () => { ultimoToque = performance.now() + 1e9; });
  controles.addEventListener('end', () => { ultimoToque = performance.now(); });
  mandos.addEventListener('click', (e) => {
    const b = e.target.closest('[data-gira]'); if (!b) return;
    giroExtra += Number(b.getAttribute('data-gira')) * Math.PI / 4; ultimoToque = performance.now(); pinta();
  });

  new ResizeObserver(() => { tamano(); pinta(); }).observe(lienzo);
  new IntersectionObserver((es) => { visible = es.some((x) => x.isIntersecting); if (visible) pinta(); }).observe(marco);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) pinta(); });

  window.attrezzo3d = { tiene: (c) => disponibles.has(c) };
  document.addEventListener('attrezzo:probador', (e) => { const d = e.detail; muestra(d.corte, d.tono, d.nombre, d.color); });

  const elegido = (attr) => document.querySelector(`[${attr}][aria-pressed="true"]`);
  const bc = elegido('data-corte'), bt = elegido('data-tono');
  tamano();
  muestra(bc ? bc.getAttribute('data-corte') : 'bob', bt ? bt.getAttribute('data-tono') : 'castano',
    bc && (bc.getAttribute('data-nombre') || bc.textContent.trim()), bt && bt.getAttribute('data-nombre'));
}

arranca();
