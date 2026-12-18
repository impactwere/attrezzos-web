/* Attrezzo'S: cabecera al bajar, «abierto ahora» según el horario y mapa de Google solo si se pide. */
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

  /* Mapa interactivo de Google solo si la persona lo pide (consentimiento: LSSI art. 22.2), y se puede quitar
     (retirar el consentimiento). No se recuerda la elección: en cada visita se vuelve a preguntar. */
  var avisoMapa = null;
  document.addEventListener('click', function (ev) {
    var ver = ev.target.closest && ev.target.closest('[data-ver-mapa]');
    var quitar = ev.target.closest && ev.target.closest('[data-quitar-mapa]');
    if (ver) {
      var c = ver.closest('.mapa-consent');
      var caja = document.createElement('div');
      caja.className = 'mapa-vivo';
      var f = document.createElement('iframe');
      f.src = c.getAttribute('data-mapa');
      f.title = c.getAttribute('data-titulo');
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer';
      f.className = 'mapa-marco';
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn btn-linea';
      b.setAttribute('data-quitar-mapa', '');
      b.textContent = 'Quitar el mapa de Google';
      caja.appendChild(f);
      caja.appendChild(b);
      avisoMapa = c;
      c.replaceWith(caja);
      b.focus();
    } else if (quitar && avisoMapa) {
      var vivo = quitar.closest('.mapa-vivo');
      vivo.replaceWith(avisoMapa);
      avisoMapa.querySelector('[data-ver-mapa]').focus();
    }
  });

  /* «Sobre esta página» está plegado: si se llega con su ancla, se abre. */
  function abreDetalle() {
    if (location.hash !== '#esta-pagina') return;
    var d = document.getElementById('esta-pagina');
    if (d) { d.open = true; d.scrollIntoView(); }
  }
  window.addEventListener('hashchange', abreDetalle);
  abreDetalle();

  pintaEstado();
  setInterval(pintaEstado, 60000);
  cabecera();
  window.addEventListener('scroll', cabecera, { passive: true });
})();
