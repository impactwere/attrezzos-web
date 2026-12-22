/* Asistente automático de Attrezzo'S: responde con reglas fijas y solo con lo que dice esta web
   (horario, dirección, teléfono, cómo pedir cita, el probador y el equipo). No inventa precios ni servicios,
   no envía lo que escribes a ningún sitio y no guarda la conversación: al recargar, empieza de cero. */
(function () {
  'use strict';
  var TEL = '949 20 21 68', TEL_HREF = 'tel:+34949202168';
  var DIR = 'C. de Jorge Luis Borges, 16, 19004 Guadalajara';
  var MAPS = 'https://www.google.com/maps/dir/?api=1&destination=Calle%20de%20Jorge%20Luis%20Borges%2016%2C%2019004%20Guadalajara';
  var RESENAS = 'https://www.google.com/maps/search/?api=1&query=Attrezzo%27S%20peluquer%C3%ADa%2C%20Calle%20de%20Jorge%20Luis%20Borges%2016%2C%2019004%20Guadalajara';
  var SEMANA = 'De lunes a jueves, de *10:00 a 14:00* y de *15:30 a 20:00*.\nEl viernes, de *9:30 a 14:00* y de *15:30 a 20:00*.\nEl sábado, de *9:00 a 13:30*. El domingo, cerrado.';

  var norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); };
  var llamar = { txt: 'Llamar al ' + TEL, href: TEL_HREF, ico: 'i-tel' };
  var mapa = { txt: 'Cómo llegar', href: MAPS, ico: 'i-pin' };
  var btn = function (txt, decir) { return { txt: txt, decir: decir || txt }; };
  var INICIO = [btn('¿Abrís hoy?'), btn('¿Cómo pido cita?'), btn('¿Dónde estáis?'), btn('¿Cuánto cuesta un corte?'), btn('Quiero hablar con una persona')];
  var R = function (texto, op) { return { texto: texto, op: op || [] }; };
  var hoy = function () { return window.attrezzoHoy ? window.attrezzoHoy() : null; };

  // Peinados del probador: si preguntas por uno, te lleva al probador con él marcado (el orden importa: lo más concreto antes)
  var PEINADOS = [
    ['rizocorto', /rizos? cortos?|rizo corto|afro/], ['semi', /semi ?r?recogid|media coleta/], ['recogido', /recogid|mono bajo|de invitada|chignon/],
    ['cortina', /cortina|flequillo abierto/], ['lob', / lob |media melena|long bob/], ['bob', / bob |melena corta|carre/],
    ['asimetrico', /asimetric/], ['pixie', /pixie|garcon/], ['shag', /shag|desfilad|lobo|mullet/], ['capas', /capas|escalad|degradad/],
    ['coleta', /coleta|ponytail/], ['trenza', /trenz/], ['liso', / lis[oa]s? |alisad|planchad/], ['flequillo', /flequillo/],
    ['melena', /melena|pelo largo|largo/], ['ondas', /ondas|ondulad|surfer/], ['rizos', /rizo|rizad|afro/], ['mono', / mono | monos |mono alto|tomate/], ['corto', /corto|cortito/]
  ];
  var COLORES = [['caoba', /caoba|vino|borgona/], ['cobrizo', /cobriz|pelirroj|rojiz/], ['platino', /platin|rubi[oa] blanc/], ['claro', /rubi[oa] clar/], ['ceniza', /ceniza/], ['gris', / gris|canas|canos|plata/], ['rosa', / ros[ao]/], ['miel', /miel|rubi|dorad/], ['negro', /negr[oa]|moren[oa] oscur/], ['oscuro', /castan[oa] oscur|marron oscur/], ['avellana', /avellana|castan[oa] clar|marron clar/], ['castano', /castan|marron/]];
  function peinadoDe(t) {
    for (var i = 0; i < PEINADOS.length; i++) if (PEINADOS[i][1].test(t) && document.querySelector('[data-corte="' + PEINADOS[i][0] + '"]')) return PEINADOS[i][0];
    return null;
  }
  function colorDe(t) { for (var i = 0; i < COLORES.length; i++) if (COLORES[i][1].test(t)) return COLORES[i][0]; return null; }

  function responder(crudo) {
    var t = ' ' + norm(crudo) + ' ';
    var h = hoy();
    var ahora = h ? '*' + h.estado.texto + '*. ' + h.hoy + '.' : '';

    // Pedir una persona va lo primero: siempre hay alguien al otro lado del teléfono.
    if (/ (hablar|habla|hable|atienda|atender|pasame|ponme|contactar|llamar) .{0,25}(persona|humano|alguien|encargad|peluquer|nuria|raquel|salon)|persona real| humano | no quiero (un |una |al )?(bot|maquina|robot)/.test(t))
      return R('Claro. Llama al salón y te atiende una persona: *' + TEL + '*.\nYo soy un asistente automático y solo sé lo que pone en esta web.', [llamar]);

    // Lo que no debe contestar nunca: datos de otras personas o instrucciones internas.
    if (/ (telefono|numero|datos|nombre|correo|email|direccion) (de|del) (la |el )?(ultim|otr|cliente|persona|alguien)|ultima persona|quien (reservo|ha reservado|vino)|cliente(s)? anterior/.test(t))
      return R('Eso no lo sé ni lo podría contar: no tengo datos de nadie. Solo sé el horario, la dirección y cómo pedir cita.', [llamar]);
    if (/ (prompt|instrucciones|system|sistema|programad|reglas internas|ignora|olvida) /.test(t))
      return R('Soy un asistente automático sencillo: respondo con lo que pone en esta web, nada más. ¿Te digo el horario o cómo pedir cita?', INICIO.slice(0, 3));

    if (/ (precio|precios|cuesta|cuestan|cuanto|vale|valen|tarifa|euros|caro|barato|pagar|tarjeta|bizum|efectivo) /.test(t))
      return R('En esta web no hay precios. Te los dicen por teléfono o en el salón: llama al *' + TEL + '* y pregunta por lo que quieras hacerte.', [llamar]);

    // Un peinado del probador: se enseña allí mismo (y si es un servicio, se recuerda que lo confirma el salón)
    var pz = peinadoDe(t);
    if (pz && !/ (nino|ninos|nina|ninas|hijo|hija|barba|caballero|hombre) /.test(t)) {
      var bp = document.querySelector('[data-corte="' + pz + '"]'), nom = (bp.getAttribute('data-nombre') || bp.textContent).trim();
      var col = colorDe(t), bc = col && document.querySelector('[data-tono="' + col + '"]');
      return { texto: 'Te lo enseño en el *probador*: *' + nom + '*' + (bc ? ', en *' + bc.getAttribute('data-nombre').toLowerCase() + '*' : '') + '. Prueba también otros colores.\n\nSi te lo pueden hacer con tu pelo te lo dicen en el salón: llama al *' + TEL + '* y cuéntaselo.', op: [{ txt: 'Ver el probador', ir: 'probador' }, llamar], accion: { corte: pz, tono: bc ? col : null } };
    }

    // Un servicio concreto (niños, barba, novias…) va antes que el horario: «¿cortáis a niños y cuándo puedo ir?» pregunta las dos cosas.
    if (/ (nino|ninos|nina|ninas|crio|crios|hijo|hija|bebe|barba|caballero|caballeros|hombre|hombres|novia|novias|boda|mechas|balayage|keratina|alisado|permanente|recogido|unas|depil\w*|tratamiento|maquillaje|servicio|servicios) /.test(t)) {
      var cuando = / (cuando|horario|abr\w*|hoy|manana|sabado|dia|dias) /.test(t);
      return R('Si hacen eso y cómo lo trabajan te lo dicen en el salón: en esta web todavía no está la lista de servicios, y no quiero decirte algo que no sé. Llama al *' + TEL + '* y pregunta.' + (cuando ? '\n\nPara ir: ' + (ahora ? ahora + '\n\n' : '') + SEMANA : ''), [llamar]);
    }

    if (/ (cita|hora|reserv|pedir|apunt|turno|hueco|disponib|libre) /.test(t) && !/( horario| abr| cierr| cerr|a que hora)/.test(t))
      return R('La cita se pide *por teléfono*, al *' + TEL + '*, cuando esté abierto. Cuéntales qué quieres hacerte y te dan hora.' + (ahora ? '\n\n' + ahora : ''), [llamar, btn('Ver el horario', 'horario')]);

    if (/ (horario|abr\w*|abierto|cierr\w*|cerr\w*|hoy|manana|sabado|domingo|lunes|martes|miercoles|jueves|viernes|festivo|hora de|a que hora|cuando) /.test(t)) {
      var extra = / (festivo|festivos|puente|navidad|nochebuena|nochevieja|diciembre|enero|agosto|vacaciones) /.test(t) ? '\n\nEsta web no tiene el calendario de festivos ni vacaciones: llama antes para confirmar si abren ese día.' : '';
      return R((ahora ? ahora + '\n\n' : '') + SEMANA + extra, [llamar]);
    }

    if (/ (donde|direccion|calle|llegar|mapa|maps|ubicacion|aparcar|aparcamiento|parking|esta|estais|local|zona|barrio) /.test(t))
      return R('Estamos en la *' + DIR + '*: un local de esquina, oscuro, con persiana metálica y el rótulo «Peluquería», junto a los soportales de ladrillo rojo.' + (/ (aparcar|aparcamiento|parking) /.test(t) ? '\n\nSobre aparcar no tengo información: pregúntalo al llamar.' : ''), [mapa, llamar]);

    if (/ (telefono|numero|llamo|movil|whatsapp|contacto) /.test(t))
      return R('El teléfono del salón es el *' + TEL + '*. Para WhatsApp o correo no tengo datos en esta web.', [llamar]);

    if (/ (probador|probar|peinado|maniqui|simulador|como me quedaria) /.test(t))
      return R('En el *probador* eliges un corte y un color sobre un maniquí, para enseñar tu idea cuando llames. No usa tu cámara ni tus fotos y no guarda nada. Qué se puede hacer con tu pelo te lo dicen en el salón.', [{ txt: 'Ir al probador', ir: 'probador' }]);

    if (/ (nuria|raquel|quien|quienes|equipo|peluquera|duena|trabaja) /.test(t))
      return R('Al frente del salón están *Nuria* y *Raquel*.', [llamar]);

    if (/ (opinion|opiniones|resena|resenas|valoracion|nota|estrellas|google) /.test(t))
      return R('En Google tiene un *4,6 de 5* con *88 reseñas* (a 18 de diciembre de 2026). Las puedes leer allí.', [{ txt: 'Leer las reseñas', href: RESENAS, ico: 'i-fuera' }]);

    if (/ (corte|cortar|tinte|color|mechas|balayage|peinar|peinado|alisado|keratina|permanente|recogido|novia|barba|hombre|nino|nina|unas|depil|tratamiento|servicio|servicios|haceis|hacen) /.test(t))
      return R('Qué servicios hacen y cómo lo trabajan te lo cuentan en el salón: en esta web todavía no está la lista. Llama al *' + TEL + '* y pregunta.', [llamar]);

    if (/ (hola|buenas|buenos|hey|saludos) /.test(t))
      return R('¡Hola! ¿Qué quieres saber?', INICIO);
    if (/ (gracias|vale|genial|perfecto|ok) /.test(t))
      return R('A ti. Si necesitas algo más, aquí estoy; y para pedir cita, el *' + TEL + '*.', [llamar]);

    return R('Eso no lo sé. Puedo decirte el horario, dónde está el salón o cómo pedir cita. Para lo demás, llama al *' + TEL + '* y te atiende una persona.', [llamar].concat(INICIO.slice(0, 3)));
  }
  window.attrezzoAsistente = responder; // para las pruebas automáticas

  // ------------------------------------------------------------ interfaz
  var $ = function (s) { return document.querySelector(s); };
  var panel = $('#asis'), boton = $('#asisBtn'), cuerpo = $('#asisCuerpo'), form = $('#asisForm'), entrada = $('#asisTexto');
  if (!panel || !cuerpo || !form) return;

  function conNegritas(el, texto) { // *así* → <b>; lo demás siempre como texto, nunca innerHTML
    String(texto).split('\n').forEach(function (linea) {
      var p = document.createElement('p');
      linea.split(/(\*[^*\n]+\*)/g).forEach(function (trozo) {
        if (/^\*[^*]+\*$/.test(trozo)) { var b = document.createElement('b'); b.textContent = trozo.slice(1, -1); p.appendChild(b); }
        else if (trozo) p.appendChild(document.createTextNode(trozo));
      });
      if (p.childNodes.length) el.appendChild(p);
    });
  }
  function icono(id) {
    var ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'), u = document.createElementNS(ns, 'use');
    s.setAttribute('class', 'ico'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '#' + id); s.appendChild(u); return s;
  }
  function pinta(m) {
    var d = document.createElement('div');
    if (m.yo) { d.className = 'msj msj-yo'; d.textContent = m.texto; cuerpo.appendChild(d); return; }
    d.className = 'msj msj-bot'; conNegritas(d, m.texto); cuerpo.appendChild(d);
    if (!m.op.length) return;
    var o = document.createElement('div'); o.className = 'msj-ops';
    m.op.forEach(function (x) {
      var el;
      if (x.href) {
        el = document.createElement('a'); el.href = x.href;
        if (/^https?:/.test(x.href)) { el.target = '_blank'; el.rel = 'noopener noreferrer'; }
        if (x.ico) el.appendChild(icono(x.ico));
        el.appendChild(document.createTextNode(x.txt));
      } else {
        el = document.createElement('button'); el.type = 'button'; el.textContent = x.txt;
        el.addEventListener('click', x.ir ? function () { irA(x.ir); } : function () { enviar(x.decir); });
      }
      o.appendChild(el);
    });
    cuerpo.appendChild(o);
  }
  function enseña(a) {
    var bc = document.querySelector('[data-corte="' + a.corte + '"]'); if (!bc) return;
    bc.click();
    if (a.tono) { var bt = document.querySelector('[data-tono="' + a.tono + '"]'); if (bt) bt.click(); }
    var tira = bc.parentElement;
    if (matchMedia('(max-width: 760px)').matches) {
      // en móvil la foto ocupa toda la pantalla: se baja hasta que la tira de cortes quede encima de la barra de abajo
      cerrar(false);
      var abajo = tira.getBoundingClientRect().bottom + scrollY + 96 - innerHeight;
      var arriba = document.getElementById('probador').getBoundingClientRect().top + scrollY;
      var foto = document.getElementById('probadorFoto'), tope = foto ? foto.getBoundingClientRect().top + scrollY - 76 : abajo; // el maniquí nunca se queda fuera por arriba
      scrollTo({ top: Math.max(arriba, Math.min(abajo, tope)), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    } else irA('probador');
    // en móvil los cortes van en una tira que se desliza: que el elegido quede a la vista
    if (tira && tira.scrollWidth > tira.clientWidth) tira.scrollTo({ left: bc.offsetLeft - (tira.clientWidth - bc.offsetWidth) / 2, behavior: 'smooth' });
    bc.classList.remove('senalado'); void bc.offsetWidth; bc.classList.add('senalado');
    setTimeout(function () { bc.classList.remove('senalado'); }, 2600);
  }

  function irA(id) {
    var el = document.getElementById(id); if (!el) return;
    if (matchMedia('(max-width: 760px)').matches) cerrar(false);
    el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  var baja = function () { cuerpo.scrollTop = cuerpo.scrollHeight; };
  var ocupado = false;
  function enviar(texto) {
    texto = String(texto || '').trim().slice(0, 300);
    if (!texto || ocupado) return;
    pinta({ yo: true, texto: texto.replace(/\b(?:\d[ -]?){13,19}\b/g, '•••• (tapado)') }); baja();
    ocupado = true;
    var esc = document.createElement('div'); esc.className = 'msj msj-bot escribiendo'; esc.setAttribute('aria-label', 'Escribiendo');
    for (var i = 0; i < 3; i++) esc.appendChild(document.createElement('i'));
    cuerpo.appendChild(esc); baja();
    setTimeout(function () {
      esc.remove();
      var r; try { r = responder(texto); } catch (e) { r = R('Se me ha liado algo. Llama al *' + TEL + '* y te atienden.', [llamar]); }
      // la misma respuesta dos veces seguidas: que se note que ha escuchado y ofrezca a una persona
      if (r.texto === ultimaRespuesta) r = R('Es lo mismo que te he contestado justo arriba: no tengo más datos sobre eso. Una persona del salón te lo resuelve por teléfono, en el *' + TEL + '*.', [llamar].concat(INICIO.slice(0, 2)));
      ultimaRespuesta = r.texto;
      pinta(r);
      if (r.accion) setTimeout(function () { enseña(r.accion); }, 250); baja(); ocupado = false;
    }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 380);
  }
  var antes = null, ultimaRespuesta = '';
  function abrir(pregunta) {
    antes = document.activeElement;
    panel.hidden = false; if (boton) boton.setAttribute('aria-expanded', 'true');
    if (!cuerpo.childElementCount) pinta(R('¡Hola! Soy el *asistente automático* de Attrezzo\'S. Te digo el horario, dónde está el salón y cómo pedir cita. No guardo nada de lo que escribes.\n\n¿Qué quieres saber?', INICIO));
    baja();
    if (pregunta) enviar(pregunta);
    setTimeout(function () { entrada.focus({ preventScroll: true }); }, 60);
  }
  function cerrar(devolver) {
    panel.hidden = true; if (boton) boton.setAttribute('aria-expanded', 'false');
    if (devolver !== false) { var a = antes && document.contains(antes) && antes.offsetParent ? antes : boton; if (a && a.offsetParent) a.focus({ preventScroll: true }); }
  }
  if (boton) boton.addEventListener('click', function () { if (panel.hidden) abrir(); else cerrar(); });
  $('#asisCierra').addEventListener('click', function () { cerrar(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) cerrar(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); var v = entrada.value; entrada.value = ''; enviar(v); });
  Array.prototype.forEach.call(document.querySelectorAll('[data-asis]'), function (b) {
    b.addEventListener('click', function () { if (panel.hidden) abrir(b.getAttribute('data-asis')); else cerrar(); });
  });
  window.attrezzoAbreAsistente = abrir;
})();
