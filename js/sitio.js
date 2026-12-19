/* Attrezzo'S: cabecera al bajar, «abierto ahora» según el horario y «Sobre esta página» abierto si se llega con su ancla. */
(function () {
  'use strict';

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

  function pintaEstado() {
    var ahora = ahoraEnMadrid(), e = estado(ahora);
    var caja = document.getElementById('estado'), txt = document.getElementById('estadoTxt');
    if (caja && txt) { txt.textContent = e.texto; caja.classList.toggle('abierto', e.abierto); caja.hidden = false; }
    var cartel = document.getElementById('cartel'), cartelTxt = document.getElementById('cartelTxt');
    if (cartel && cartelTxt) { cartelTxt.textContent = e.abierto ? 'Abierto' : 'Cerrado'; cartel.classList.toggle('abierto', e.abierto); cartel.hidden = false; }
    var filas = document.querySelectorAll('#tablaHorario tr[data-dia]');
    for (var i = 0; i < filas.length; i++) {
      var hoy = +filas[i].getAttribute('data-dia') === ahora.dia;
      filas[i].classList.toggle('hoy', hoy);
      if (hoy) filas[i].setAttribute('aria-current', 'date'); else filas[i].removeAttribute('aria-current');
    }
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

  /* Vídeo de la portada: solo en pantallas anchas, sin «reducir movimiento» ni ahorro de datos. Si no, se queda la foto. */
  function videoPortada() {
    var v = document.getElementById('portadaVideo');
    if (!v || typeof v.play !== 'function') return;
    var c = navigator.connection || {};
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || c.saveData || /(^|-)2g$/.test(c.effectiveType || '') || !matchMedia('(min-width: 761px)').matches) return;
    var webm = v.canPlayType('video/webm; codecs="vp9"');
    v.src = webm ? v.getAttribute('data-webm') : v.getAttribute('data-mp4');
    v.addEventListener('playing', function () { v.classList.add('vivo'); }, { once: true });
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }

  /* Probador de peinados: three.js y los modelos solo se piden cuando la sección se acerca a la pantalla. */
  function probador() {
    var caja = document.getElementById('probadorCaja');
    if (!caja) return;
    var prueba = document.createElement('canvas');
    var gl = null; try { gl = prueba.getContext('webgl2') || prueba.getContext('webgl'); } catch (e) {}
    if (!gl || !('IntersectionObserver' in window)) { caja.classList.add('sin-3d'); return; }
    var hecho = false;
    var io = new IntersectionObserver(function (e) {
      if (hecho || !e[0].isIntersecting) return;
      hecho = true; io.disconnect();
      caja.classList.add('cargando');
      import('./probador.js').then(function (m) { m.montaProbador(caja); }).catch(function () { caja.classList.add('sin-3d'); caja.classList.remove('cargando'); });
    }, { rootMargin: '600px 0px' });
    io.observe(caja);
  }

  pintaEstado();
  videoPortada();
  probador();
  setInterval(pintaEstado, 60000);
  cabecera();
  window.addEventListener('scroll', cabecera, { passive: true });
})();
