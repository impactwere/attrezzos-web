/* Attrezzo'S: «abierto ahora» según el horario, diálogos previos de llamar y de cómo llegar, probador de cortes y «Sobre esta página». */
(function () {
  'use strict';
  var BASE_JS = (document.currentScript && document.currentScript.src) || location.href;

  /* Horario: día de la semana (0 = domingo) → tramos en minutos desde las 0:00. Si cambia, cambiar también la tabla y el JSON-LD de index.html. */
  var H = function (h, m) { return h * 60 + m; };
  var TARDE = [H(15, 30), H(20, 0)];
  var HORARIO = {
    0: [],
    1: [[H(10, 0), H(14, 0)], TARDE],
    2: [[H(10, 0), H(14, 0)], TARDE],
    3: [[H(10, 0), H(14, 0)], TARDE],
    4: [[H(10, 0), H(14, 0)], TARDE],
    5: [[H(9, 30), H(14, 0)], TARDE],
    6: [[H(9, 0), H(13, 30)]]
  };
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var hora = function (min) { return Math.floor(min / 60) + ':' + String(min % 60).padStart(2, '0'); };

  /* La hora de Guadalajara (Europe/Madrid), aunque el visitante tenga el reloj en otra zona. */
  function ahoraEnMadrid() {
    try {
      var partes = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
      var v = {}; partes.forEach(function (p) { v[p.type] = p.value; });
      var dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(v.weekday);
      return { dia: dia, min: +v.hour * 60 + +v.minute };
    } catch (e) { var d = new Date(); return { dia: d.getDay(), min: d.getHours() * 60 + d.getMinutes() }; }
  }

  /* Devuelve { abierto, texto } para un momento dado. Se exporta para las pruebas. */
  function estado(ahora) {
    var tramos = HORARIO[ahora.dia];
    for (var i = 0; i < tramos.length; i++) {
      if (ahora.min >= tramos[i][0] && ahora.min < tramos[i][1]) return { abierto: true, texto: 'Abierto ahora · hasta las ' + hora(tramos[i][1]) };
    }
    for (var j = 0; j < tramos.length; j++) if (tramos[j][0] > ahora.min) return { abierto: false, texto: 'Cerrado ahora · abre hoy a las ' + hora(tramos[j][0]) };
    for (var k = 1; k <= 7; k++) {
      var d = (ahora.dia + k) % 7;
      if (HORARIO[d].length) return { abierto: false, texto: 'Cerrado ahora · abre ' + (k === 1 ? 'mañana' : 'el ' + DIAS[d]) + ' a las ' + hora(HORARIO[d][0][0]) };
    }
    return { abierto: false, texto: 'Cerrado ahora' };
  }
  window.attrezzoEstado = estado;

  /* Texto con el horario de hoy, para los diálogos y el asistente. */
  function textoHoy(dia) {
    var t = HORARIO[dia];
    if (!t.length) return 'Hoy (' + DIAS[dia] + ') está cerrado';
    return 'Hoy, ' + DIAS[dia] + ': ' + t.map(function (x) { return hora(x[0]) + '–' + hora(x[1]); }).join(' y ');
  }
  window.attrezzoHoy = function () { var a = ahoraEnMadrid(); return { estado: estado(a), hoy: textoHoy(a.dia) }; };

  function pintaEstado() {
    var ahora = ahoraEnMadrid(), e = estado(ahora);
    var caja = document.getElementById('estado'), txt = document.getElementById('estadoTxt');
    if (caja && txt) { txt.textContent = e.texto; caja.classList.toggle('abierto', e.abierto); caja.hidden = false; }
    var cartel = document.getElementById('cartel'), cartelTxt = document.getElementById('cartelTxt');
    if (cartel && cartelTxt) { cartelTxt.textContent = e.abierto ? 'Abierto' : 'Cerrado'; cartel.classList.toggle('abierto', e.abierto); cartel.hidden = false; }
    var cortos = document.querySelectorAll('[data-estado-corto]');
    for (var c = 0; c < cortos.length; c++) { cortos[c].classList.toggle('abierto', e.abierto); cortos[c].querySelector('span').textContent = e.abierto ? 'Abierto ahora' : 'Cerrado ahora'; cortos[c].hidden = false; }
    var hojas = document.querySelectorAll('[data-estado]');
    for (var h = 0; h < hojas.length; h++) { hojas[h].classList.toggle('abierto', e.abierto); hojas[h].querySelector('span').textContent = e.texto; }
    var hoys = document.querySelectorAll('[data-hoy]');
    for (var y = 0; y < hoys.length; y++) hoys[y].textContent = textoHoy(ahora.dia);
    var consejo = document.querySelector('[data-consejo]');
    if (consejo) consejo.textContent = e.abierto ? 'Ahora están en el salón: dinos qué quieres hacerte y te damos hora.' : 'Ahora está cerrado: puedes llamar cuando abra, o copiar el número para luego.';
    var filas = document.querySelectorAll('#tablaHorario tr[data-dia]');
    for (var i = 0; i < filas.length; i++) {
      var hoy = +filas[i].getAttribute('data-dia') === ahora.dia;
      filas[i].classList.toggle('hoy', hoy);
      if (hoy) filas[i].setAttribute('aria-current', 'date'); else filas[i].removeAttribute('aria-current');
    }
  }

  /* El menú marca la sección que se está viendo. */
  // Opiniones: la nota aparece y las estrellas se rellenan una vez, al llegar (sin movimiento si se pide menos movimiento)
  function animaOpiniones() {
    var op = document.getElementById('opiniones');
    if (!op || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.classList.add('js-anima');
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { op.classList.add('visto'); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(op);
  }

  function menuActivo() {
    var enlaces = document.querySelectorAll('.nav a[href^="#"]');
    if (!enlaces.length || !('IntersectionObserver' in window)) return;
    var porId = {};
    for (var i = 0; i < enlaces.length; i++) porId[enlaces[i].getAttribute('href').slice(1)] = enlaces[i];
    var vistas = {};
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { vistas[x.target.id] = x.isIntersecting; });
      var activo = null;
      for (var id in porId) if (vistas[id]) { activo = id; break; }
      for (var k in porId) { if (k === activo) porId[k].setAttribute('aria-current', 'true'); else porId[k].removeAttribute('aria-current'); }
    }, { rootMargin: '-45% 0px -50% 0px' });
    for (var id2 in porId) { var sec = document.getElementById(id2); if (sec) io.observe(sec); }
  }

  function cabecera() {
    var cab = document.getElementById('cab');
    if (cab) cab.classList.toggle('solida', window.scrollY > 40);
  }

  /* «Sobre esta página» está plegado: si se llega con su ancla, se abre. */
  function abreDetalle() {
    if (location.hash !== '#esta-pagina') return;
    var d = document.getElementById('esta-pagina');
    if (d) { d.open = true; d.scrollIntoView(); }
  }
  window.addEventListener('hashchange', abreDetalle);
  abreDetalle();

  /* Diálogos previos: los enlaces de llamar y de Google Maps funcionan solos sin JavaScript;
     con él, antes se enseña un diálogo con el número o la dirección, el horario de hoy y el botón de verdad. */
  function dialogos() {
    var dl = document.getElementById('dlgLlamar'), dm = document.getElementById('dlgMapa');
    if (!dl || !dm || typeof dl.showModal !== 'function') return;
    var origen = null;
    document.addEventListener('click', function (ev) {
      var a = ev.target.closest && ev.target.closest('[data-dialogo]');
      if (!a || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button) return;
      ev.preventDefault();
      origen = a;
      pintaEstado();
      (a.getAttribute('data-dialogo') === 'mapa' ? dm : dl).showModal();
    });
    [dl, dm].forEach(function (d) {
      d.addEventListener('click', function (ev) {
        if (ev.target === d || (ev.target.closest && ev.target.closest('[data-cierra]'))) d.close();
        var c = ev.target.closest && ev.target.closest('[data-copia]');
        if (c) copia(c);
        var ir = ev.target.closest && ev.target.closest('a[href]');
        if (ir) setTimeout(function () { d.close(); }, 0);
      });
      d.addEventListener('close', function () { if (origen && document.contains(origen)) origen.focus(); origen = null; });
    });
  }
  function copia(btn) {
    var texto = btn.getAttribute('data-copia'), etiqueta = btn.lastChild;
    var hecho = function () {
      var antes = etiqueta.textContent; btn.classList.add('copiado'); etiqueta.textContent = 'Copiado';
      setTimeout(function () { btn.classList.remove('copiado'); etiqueta.textContent = antes; }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto).then(hecho, function () {});
  }

  /* Probador de cortes: cada corte y color es una foto ya hecha; se cambia al pulsar, sin guardar nada. */
  function probador() {
    var img = document.getElementById('probadorImg'), marco = document.getElementById('probadorFoto'), txt = document.getElementById('eleccion');
    if (!img || !marco) return;
    var corte = 'bob', tono = 'castano', pedido = 0;
    var nombre = function (b) { return b.getAttribute('data-nombre') || b.textContent.trim(); };  // data-nombre: sin la descripción
    function pinta() {
      var bc = document.querySelector('[data-corte="' + corte + '"]'), bt = document.querySelector('[data-tono="' + tono + '"]');
      var n = nombre(bc), c = nombre(bt), src = 'assets/probador/' + corte + '-' + tono + '.webp', yo = ++pedido;
      if (txt) {
        txt.textContent = n + ' · ' + c;
        var d = bt.querySelector('small');  // cómo es el color en palabras (para quien no distingue bien los tonos)
        if (d) { var sm = document.createElement('small'); sm.textContent = d.textContent; txt.appendChild(sm); }
      }
      document.dispatchEvent(new CustomEvent('attrezzo:probador', { detail: { corte: corte, tono: tono, nombre: n, color: c } }));
      if (marco.classList.contains('en-3d') && window.attrezzo3d && window.attrezzo3d.tiene(corte)) { img.src = src; return; }
      marco.classList.add('cambia');
      var pre = new Image();
      pre.onload = pre.onerror = function () {
        if (yo !== pedido) return;
        img.src = src; img.alt = 'Maniquí de cerámica peinado: ' + n.toLowerCase() + ', color ' + c.toLowerCase();
        marco.classList.remove('cambia');
      };
      pre.src = src;
    }
    function grupo(attr, fija) {
      var bs = document.querySelectorAll('[' + attr + ']');
      for (var i = 0; i < bs.length; i++) bs[i].addEventListener('click', function () {
        for (var j = 0; j < bs.length; j++) bs[j].setAttribute('aria-pressed', String(bs[j] === this));
        fija(this.getAttribute(attr)); pinta();
      });
    }
    grupo('data-corte', function (v) { corte = v; });
    grupo('data-tono', function (v) { tono = v; });
    /* El maniquí en 3D se carga solo cuando el probador se acerca a la pantalla (three.js, servido desde vendor/). */
    var carga = function () {
      // solo si hay algún corte con modelo 3D; si no, ni se descarga three.js
      fetch('assets/probador/3d/modelos.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (l) {
        if (Array.isArray(l) && l.length) return import(new URL('probador3d.js', BASE_JS).href);
      }).catch(function () { /* sin 3D: se queda la foto */ });
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { if (es.some(function (x) { return x.isIntersecting; })) { io.disconnect(); carga(); } }, { rootMargin: '400px 0px' });
      io.observe(marco);
    } else carga();
  }

  pintaEstado();
  dialogos();
  probador();
  menuActivo(); animaOpiniones();
  setInterval(pintaEstado, 60000);
  cabecera();
  window.addEventListener('scroll', cabecera, { passive: true });
})();
