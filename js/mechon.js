/* Portada de Attrezzo'S: una melena dibujada mechón a mechón que se peina con el cursor o el dedo y se corta al pulsar.
   Es un adorno (aria-hidden): sin JavaScript o con «menos movimiento» la portada se entiende igual. Solo dibuja mientras algo se mueve. */
(function () {
  'use strict';
  var lienzo = document.getElementById('mechon');
  if (!lienzo || !lienzo.getContext) return;
  var ctx = lienzo.getContext('2d');
  var quieto = matchMedia('(prefers-reduced-motion: reduce)');
  var NODOS = 11, W = 0, H = 0, dpr = 1, pelos = [], caidos = [], tonos = [], vivo = false, ultimo = 0, visible = true, ligero = 1, lentos = 0;
  var peine = { x: 0, y: 0, vx: 0, vy: 0, dentro: false };

  /* azar repetible: la melena es siempre la misma */
  var semilla = 7;
  function azar() { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; }

  /* de más oscuro (detrás) a más claro (delante): raíz, brillo de arriba, medio, brillo de abajo y puntas */
  var TONOS = [
    ['#1d100a', '#2f1b11', '#23140c', '#2d1a10', '#2a170d'],
    ['#2a170e', '#4f301e', '#331d12', '#472a19', '#3a2114'],
    ['#331c11', '#6b4229', '#402416', '#5e3821', '#4a2a19'],
    ['#3c2114', '#8a5838', '#4d2c1a', '#744729', '#5a341e'],
    ['#43261a', '#a9734b', '#583320', '#8c5834', '#6b3f24'],
    ['#4b2a1b', '#c78f63', '#643a23', '#a56b41', '#7d4a2a']
  ];

  function perfil(u) { /* dónde acaban las puntas según el ancho: corte recto con una caída suave hacia la cara */
    return 0.74 + 0.2 * Math.pow(Math.sin(Math.min(1, u * 1.15 + 0.12) * Math.PI / 2), 0.9);
  }

  function crea() {
    var caja = lienzo.getBoundingClientRect();
    if (!caja.width || !caja.height) return;
    W = caja.width; H = caja.height; dpr = ligero < 1 ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
    semilla = 7; pelos = []; caidos = [];
    var n = Math.round(Math.min(1000, Math.max(420, W * 1.2)) * ligero), mechas = Math.max(6, Math.round(W / 74));
    var centros = [], i, j, esc = Math.min(1, H / 620);
    for (i = 0; i < mechas; i++) centros.push({ fase: i * 0.26 + azar() * 0.45, amp: (15 + azar() * 12) * esc, luz: i % 3, peso: 0.9 + azar() * 0.16, junta: 0.42 + azar() * 0.28, largo: (azar() - 0.5) * 0.04 });
    for (i = 0; i < n; i++) {
      var u = (i + azar()) / n, capa = Math.min(5, Math.floor(Math.pow(azar(), 0.95) * 6)); if (u < 0.07 && capa < 2) capa = 3;
      var m = Math.max(0, Math.min(mechas - 1, Math.floor(u * mechas + (azar() - 0.5) * 0.7))), c = centros[m], cx = (m + 0.5) / mechas;
      var fin = Math.min(0.97, perfil(u) + c.largo + (azar() - 0.5) * 0.03), raiz = W * 0.19 + u * W * 0.84;
      if (capa < 2) fin *= capa ? 0.965 : 0.92; /* los gruesos de detrás acaban antes: las puntas que se ven son finas */
      var p = { capa: capa, luz: c.luz, fin: fin, corte: 1, crece: 0, base: new Float32Array(NODOS), off: new Float32Array(NODOS), vel: new Float32Array(NODOS), peso: c.peso + azar() * 0.02 };
      var des = (azar() - 0.5) * 9 * esc, suelto = azar() < 0.06 ? (azar() - 0.5) * 44 * esc : 0;
      for (j = 0; j < NODOS; j++) {
        var s = j / (NODOS - 1);
        var haciaElCentro = (cx * W - raiz) * c.junta * Math.pow(s, 1.7);
        p.base[j] = raiz + haciaElCentro + Math.sin(s * 4.6 + c.fase) * c.amp * Math.pow(s, 1.15) + des * s + suelto * s * s - Math.pow(s, 2.2) * (1 - u) * W * 0.085;
      }
      pelos.push(p);
    }
    pelos.sort(function (a, b) { return a.capa - b.capa || a.luz - b.luz; });
    tonos = TONOS.map(function (t) {
      return [0, 0.045, -0.035].map(function (d) { /* el brillo no cae a la misma altura en todos los mechones */
        var g = ctx.createLinearGradient(0, 0, W * 0.12, H);
        g.addColorStop(0, t[0]); g.addColorStop(0.12 + d, t[0]); g.addColorStop(0.25 + d, t[1]); g.addColorStop(0.4 + d, t[2]);
        g.addColorStop(0.62 + d, t[3]); g.addColorStop(0.8 + d, t[4]); g.addColorStop(1, t[4]);
        return g;
      });
    });
  }

  function trazo(p) {
    var fin = p.fin * p.corte, tope = (NODOS - 1) * p.corte, ult = Math.floor(tope), paso = H * p.fin / (NODOS - 1), j;
    var x0 = p.base[0] + p.off[0], y0 = -4;
    ctx.moveTo(x0, y0);
    for (j = 1; j <= ult; j++) {
      var x1 = p.base[j] + p.off[j], y1 = j * paso;
      ctx.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
      x0 = x1; y0 = y1;
    }
    if (ult < NODOS - 1) {
      var f = tope - ult, xa = p.base[ult] + p.off[ult], xb = p.base[ult + 1] + p.off[ult + 1];
      ctx.quadraticCurveTo(x0, y0, xa + (xb - xa) * f, H * fin);
    } else ctx.lineTo(x0, y0);
  }

  function dibuja() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'butt';
    var k = 0, capa, luz;
    while (k < pelos.length) {
      capa = pelos[k].capa; luz = pelos[k].luz;
      ctx.beginPath();
      while (k < pelos.length && pelos[k].capa === capa && pelos[k].luz === luz) trazo(pelos[k++]);
      ctx.lineWidth = [6.5, 3, 1.6, 1.15, 0.9, 0.7][capa] / Math.sqrt(ligero);
      ctx.strokeStyle = tonos[capa][luz]; ctx.stroke();
    }
    for (var i = 0; i < caidos.length; i++) {
      var c = caidos[i];
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.a); ctx.globalAlpha = Math.max(0, Math.min(1, c.vida * 1.6));
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(c.curva, c.largo / 2, 0, c.largo);
      ctx.lineWidth = 1; ctx.strokeStyle = c.color; ctx.stroke(); ctx.restore();
    }
  }

  /* pasos fijos: con fotogramas largos un muelle calculado de golpe se vuelve loco */
  function mueve(dt) {
    var n = Math.max(1, Math.min(5, Math.round(dt / 16.7))), sigue = false;
    while (n--) sigue = paso1();
    return sigue;
  }
  function paso1() {
    var energia = 0, i, j, f = 1;
    var rx = 92, ry = 130, empuja = peine.dentro && (Math.abs(peine.vx) > 0.05 || Math.abs(peine.vy) > 0.05);
    for (i = 0; i < pelos.length; i++) {
      var p = pelos[i], paso = H * p.fin / (NODOS - 1);
      for (j = 1; j < NODOS; j++) {
        var s = j / (NODOS - 1), muelle = 0.020 - 0.010 * s, tira = 0.2;
        var a = -p.off[j] * muelle + (p.off[j - 1] - p.off[j]) * tira + (j < NODOS - 1 ? (p.off[j + 1] - p.off[j]) * tira * 0.45 : 0);
        if (empuja) {
          var dx = p.base[j] + p.off[j] - peine.x, dy = j * paso - peine.y;
          if (dx > -rx && dx < rx && dy > -ry * 0.6 && dy < ry * 1.6) {
            var q = (1 - Math.abs(dx) / rx) * (1 - Math.min(1, Math.abs(dy) / (ry * 1.6)));
            a += q * (peine.vx * 0.22 + (dx >= 0 ? 1 : -1) * Math.min(5, Math.abs(peine.vy)) * 0.08);
          }
        }
        p.vel[j] = (p.vel[j] + a * f / p.peso) * Math.pow(0.88, f);
        p.off[j] += p.vel[j] * f;
        if (p.off[j] > 120) p.off[j] = 120; else if (p.off[j] < -120) p.off[j] = -120;
        energia += Math.abs(p.vel[j]) + Math.abs(p.off[j]) * 0.02;
      }
      if (p.corte < 1) {
        energia += 1;
        if (performance.now() > p.crece) { p.corte += (1 - p.corte) * 0.028 * f + 0.0006 * f; if (p.corte > 0.999) p.corte = 1; }
      }
    }
    for (i = caidos.length - 1; i >= 0; i--) {
      var c = caidos[i];
      c.vy += 0.42 * f; c.vy *= 0.985; c.y += c.vy * f; c.x += c.vx * f; c.a += c.giro * f; c.vida -= 0.014 * f;
      if (c.vida <= 0 || c.y > H + 60) caidos.splice(i, 1);
    }
    peine.vx *= 0.7; peine.vy *= 0.7;
    return energia > pelos.length * 0.02 || caidos.length > 0;
  }

  function bucle(t) {
    if (!vivo) return;
    /* en un equipo que no llega a 28 fotogramas por segundo, menos pelos y menos resolución (una sola vez) */
    if (ultimo && ligero === 1 && (lentos += t - ultimo > 36 ? 1 : -0.5) > 10) { ligero = 0.7; lentos = 0; var off = pelos.map(function (p) { return p.off[NODOS - 1]; }); crea(); if (off[0] > 1) entra(off[0]); }
    if (lentos < 0) lentos = 0;
    var sigue = mueve(t - (ultimo || t - 16)); ultimo = t;
    dibuja();
    if (sigue && visible) requestAnimationFrame(bucle); else { vivo = false; ultimo = 0; }
  }
  function despierta() { if (!vivo && visible && !quieto.matches) { vivo = true; ultimo = 0; requestAnimationFrame(bucle); } }

  function punto(e) { var r = lienzo.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  var inicio = null;
  lienzo.addEventListener('pointermove', function (e) {
    var p = punto(e);
    if (peine.dentro) { peine.vx = Math.max(-26, Math.min(26, p.x - peine.x)); peine.vy = Math.max(-26, Math.min(26, p.y - peine.y)); }
    peine.x = p.x; peine.y = p.y; peine.dentro = true; despierta();
  });
  lienzo.addEventListener('pointerleave', function () { peine.dentro = false; });
  lienzo.addEventListener('pointerdown', function (e) { inicio = punto(e); });
  lienzo.addEventListener('pointerup', function (e) {
    var p = punto(e);
    if (inicio && Math.abs(p.x - inicio.x) < 8 && Math.abs(p.y - inicio.y) < 8) corta(p.x, p.y);
    inicio = null; if (e.pointerType !== 'mouse') peine.dentro = false;
  });

  /* tijeretazo: los pelos cercanos se quedan a esa altura, lo cortado cae y al rato vuelve a crecer */
  function corta(x, y) {
    if (quieto.matches) return;
    var ancho = Math.max(110, W * 0.19), hasta = performance.now() + 4200;
    for (var i = 0; i < pelos.length; i++) {
      var p = pelos[i], j = Math.min(NODOS - 1, Math.max(1, Math.round(y / (H * p.fin) * (NODOS - 1)))), px = p.base[j] + p.off[j], d = Math.abs(px - x);
      if (d > ancho) continue;
      var alto = Math.max(0.16, (y + d * d / ancho * 0.10 + (azar() - 0.5) * 9) / (H * p.fin));
      if (alto >= p.corte) continue;
      if (p.capa > 1 && caidos.length < 240) {
        caidos.push({ x: px, y: alto * H * p.fin, largo: Math.min(H * p.fin * (p.corte - alto), 190) * (0.5 + azar() * 0.5), a: 0, giro: (azar() - 0.5) * 0.06, vx: (azar() - 0.5) * 2.2, vy: azar() * 1.5, curva: (azar() - 0.5) * 34, vida: 1, color: TONOS[p.capa][1] });
      }
      p.corte = alto; p.crece = hasta + azar() * 500;
      for (var k = j; k < NODOS; k++) p.vel[k] += (px - x) / ancho * 3;
    }
    despierta();
  }

  function entra(px) { for (var i = 0; i < pelos.length; i++) for (var j = 1; j < NODOS; j++) { var s = j / (NODOS - 1); pelos[i].off[j] = px * s * s; } }
  function arranca() {
    crea();
    if (!pelos.length) return;
    if (!quieto.matches && !arranca.hecho) { /* única entrada: la melena cae a su sitio */
      entra(Math.min(70, H * 0.11));
    }
    arranca.hecho = true;
    dibuja(); lienzo.classList.add('listo'); despierta();
  }
  arranca();
  var espera = 0, anchoVisto = innerWidth;
  addEventListener('resize', function () { /* en el móvil la barra del navegador cambia el alto: solo se rehace si cambia el ancho */
    if (innerWidth === anchoVisto) return;
    anchoVisto = innerWidth; clearTimeout(espera); espera = setTimeout(arranca, 160);
  });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) despierta(); }).observe(lienzo);
  if (quieto.addEventListener) quieto.addEventListener('change', arranca);
  var pista = document.querySelector('.mechon-pista');
  lienzo.addEventListener('pointerup', function () { if (pista) pista.classList.add('sabida'); }, { once: true });
  window.attrezzoMechon = { corta: corta, mide: function () { var a = performance.now(), i; for (i = 0; i < 20; i++) paso1(); var b = performance.now(); for (i = 0; i < 20; i++) dibuja(); ctx.getImageData(0, 0, 1, 1); return [(b - a) / 20, (performance.now() - b) / 20, pelos.length, ligero]; }, vivo: function () { return vivo; } };
})();
