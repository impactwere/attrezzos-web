/* Probador de peinados de Attrezzo'S: un maniquí 3D (sin cara real) al que se le cambian el peinado y el color.
   No usa la cámara ni fotos del visitante y no guarda nada. Se carga solo cuando la sección se acerca a la pantalla
   (js/sitio.js lo importa) y solo baja el modelo del peinado que se elige. three.js va en vendor/three (licencia MIT). */
import * as THREE from '../vendor/three/three.module.min.js';
import { GLTFLoader } from '../vendor/three/GLTFLoader.js';
import { OrbitControls } from '../vendor/three/OrbitControls.js';

const COLORES = {
  castano: 0x4a2f1f,
  negro: 0x1d1714,
  cobrizo: 0x8c3f1c,
  miel: 0xb5844a,
  ceniza: 0x9a9184
};

/* Textura de mechones dibujada en el momento: rayas finas a lo largo del pelo (v va de la coronilla a las puntas). */
function texturaMechones() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#cfcfcf'; g.fillRect(0, 0, c.width, c.height);
  let semilla = 7;
  const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
  for (let i = 0; i < 1400; i++) {
    const x = azar() * c.width, luz = 150 + azar() * 105, ancho = .6 + azar() * 1.8;
    g.strokeStyle = `rgba(${luz},${luz},${luz},${.35 + azar() * .5})`;
    g.lineWidth = ancho;
    g.beginPath(); g.moveTo(x, 0);
    g.bezierCurveTo(x + (azar() - .5) * 6, c.height * .35, x + (azar() - .5) * 8, c.height * .7, x + (azar() - .5) * 5, c.height);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
  t.repeat.set(3, 1);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function montaProbador(caja) {
  const lienzo = caja.querySelector('canvas');
  const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let render;
  try {
    render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch (e) {
    caja.classList.add('sin-3d');
    return null;
  }
  render.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  render.outputColorSpace = THREE.SRGBColorSpace;
  render.toneMapping = THREE.ACESFilmicToneMapping;
  render.toneMappingExposure = 1.05;

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(28, 1, .01, 10);
  camara.position.set(.42, .02, .86);

  escena.add(new THREE.HemisphereLight(0xfff4e6, 0x8a6a52, 1.1));
  const clave = new THREE.DirectionalLight(0xffe7cc, 2.4); clave.position.set(1.2, 1.4, 1.6); escena.add(clave);
  const relleno = new THREE.DirectionalLight(0xd9e4ff, .5); relleno.position.set(-1.5, .3, .8); escena.add(relleno);
  const contra = new THREE.DirectionalLight(0xffd6a8, 1.6); contra.position.set(-.6, 1, -1.6); escena.add(contra);

  const controles = new OrbitControls(camara, lienzo);
  controles.target.set(0, -.045, 0);
  controles.enablePan = false;
  controles.enableDamping = !reducir;
  controles.dampingFactor = .08;
  controles.minDistance = .55; controles.maxDistance = 1.2;
  controles.minPolarAngle = Math.PI * .28; controles.maxPolarAngle = Math.PI * .62;
  controles.autoRotate = !reducir; controles.autoRotateSpeed = .7;
  controles.update();

  const materialCabeza = new THREE.MeshStandardMaterial({ color: 0xe8d8c4, roughness: .78, metalness: 0 });
  const mechones = texturaMechones();
  const materialPelo = new THREE.MeshStandardMaterial({
    color: COLORES.castano, map: mechones, bumpMap: mechones, bumpScale: 1.2,
    roughness: .5, metalness: 0, side: THREE.DoubleSide
  });

  const cargador = new GLTFLoader();
  const cache = new Map();
  const carga = (nombre) => {
    if (!cache.has(nombre)) {
      cache.set(nombre, cargador.loadAsync(`assets/probador/${nombre}.glb`).then((g) => {
        g.scene.traverse((o) => { if (o.isMesh) { o.material = nombre === 'cabeza' ? materialCabeza : materialPelo; } });
        return g.scene;
      }));
    }
    return cache.get(nombre);
  };

  let pelo = null, pedido = '', anima = 0, pidoFrame = false, visible = true;
  const estado = caja.querySelector('[data-estado]');
  const avisa = (t) => { if (estado) estado.textContent = t; };

  function dibuja() {
    pidoFrame = false;
    const cambia = controles.update();
    if (pelo && anima < 1) {
      anima = reducir ? 1 : Math.min(1, anima + .08);
      const e = 1 - Math.pow(1 - anima, 3);
      pelo.scale.setScalar(.94 + .06 * e);
      pelo.position.y = .012 * (1 - e);
    }
    render.render(escena, camara);
    if (cambia || controles.autoRotate || anima < 1) pide();
  }
  function pide() { if (!pidoFrame && visible) { pidoFrame = true; requestAnimationFrame(dibuja); } }
  controles.addEventListener('change', pide);
  controles.addEventListener('start', () => { controles.autoRotate = false; });

  function ajusta() {
    const w = lienzo.clientWidth, h = lienzo.clientHeight;
    if (!w || !h) return;
    render.setSize(w, h, false);
    camara.aspect = w / h; camara.updateProjectionMatrix();
    pide();
  }
  new ResizeObserver(ajusta).observe(lienzo);

  new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) pide(); }).observe(lienzo);

  async function ponPeinado(nombre, etiqueta) {
    pedido = nombre;
    caja.classList.add('cargando');
    avisa(`Cargando ${etiqueta}…`);
    try {
      const modelo = await carga(`pelo-${nombre}`);
      if (pedido !== nombre) return;
      if (pelo) escena.remove(pelo);
      pelo = modelo; anima = 0;
      escena.add(pelo);
      avisa(`Peinado: ${etiqueta}`);
    } catch (e) {
      avisa('No se ha podido cargar este peinado. Prueba otro.');
    }
    caja.classList.remove('cargando');
    pide();
  }

  function ponColor(clave, etiqueta) {
    materialPelo.color.setHex(COLORES[clave] || COLORES.castano);
    avisa(`Color: ${etiqueta}`);
    pide();
  }

  /* Botones: un grupo de peinados y otro de colores, con aria-pressed. */
  const grupo = (sel, alPulsar) => {
    const botones = [...caja.querySelectorAll(sel)];
    botones.forEach((b) => b.addEventListener('click', () => {
      botones.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      alPulsar(b.dataset.valor, b.dataset.nombre || b.textContent.trim());
    }));
    return botones;
  };
  const peinados = grupo('[data-peinado]', ponPeinado);
  grupo('[data-color]', ponColor);

  carga('cabeza').then((cabeza) => { escena.add(cabeza); pide(); }).catch(() => { caja.classList.add('sin-3d'); });
  const inicial = peinados.find((b) => b.getAttribute('aria-pressed') === 'true') || peinados[0];
  if (inicial) ponPeinado(inicial.dataset.valor, inicial.dataset.nombre || inicial.textContent.trim());
  caja.classList.add('listo');
  ajusta();
  return { ponPeinado, ponColor };
}
