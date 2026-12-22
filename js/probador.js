/* Probador de Attrezzo'S: un espejo donde cortas con la tijera a la altura que quieras y tiñes con la carta de color.
   Cada corte es una lámina (foto a la izquierda, máscara del pelo a la derecha; la hace Proyectos/Attrezzos/3D_probador/laminas.py)
   y el color se calcula aquí, en tu navegador, con WebGL (o píxel a píxel si no hay). No usa la cámara, no envía ni guarda nada. */
(function () {
  'use strict';
  var espejo = document.getElementById('probadorFoto'), lienzo = document.getElementById('probadorLienzo'), img = document.getElementById('probadorImg');
  var tijera = document.getElementById('tijera'), txt = document.getElementById('eleccion'), etq = document.getElementById('tijeraTxt'), linea = document.getElementById('tijeraLinea');
  if (!espejo || !lienzo || !img || !tijera) return;
  var calma = matchMedia('(prefers-reduced-motion: reduce)');

  /* lo/hi: luz del pelo más oscuro y más claro de la foto; fin: hasta dónde llega el pelo (0 arriba, 1 abajo). Salen de cortes.json. */
  var CORTES = /*CORTES*/{
    corto: { lo: 0.024, hi: 0.567, arriba: 0.083, fin: 0.513 },
    bob: { lo: 0.021, hi: 0.581, arriba: 0.098, fin: 0.611 },
    lob: { lo: 0.023, hi: 0.532, arriba: 0.097, fin: 0.774 },
    flequillo: { lo: 0.021, hi: 0.556, arriba: 0.098, fin: 0.802 },
    melena: { lo: 0.021, hi: 0.527, arriba: 0.098, fin: 0.998 },
    capas: { lo: 0.021, hi: 0.558, arriba: 0.093, fin: 0.888 },
    ondas: { lo: 0.016, hi: 0.538, arriba: 0.093, fin: 0.843 },
    trenza: { lo: 0.011, hi: 0.531, arriba: 0.095, fin: 0.918 },
    rizos: { lo: 0.02, hi: 0.6, arriba: 0.095, fin: 0.711 },
    coleta: { lo: 0.004, hi: 0.533, arriba: 0.038, fin: 0.841 },
    mono: { lo: 0.014, hi: 0.547, arriba: 0.097, fin: 0.562 },
    cortina: { lo: 0.049, hi: 0.575, arriba: 0.102, fin: 0.925 },
    pixie: { lo: 0.028, hi: 0.597, arriba: 0.113, fin: 0.456 },
    rizocorto: { lo: 0.038, hi: 0.61, arriba: 0.089, fin: 0.479 },
    semi: { lo: 0.036, hi: 0.552, arriba: 0.092, fin: 0.963 }
  }/*FIN*/;
  /* los que se eligen con la tijera, de más corto a más largo, y a qué altura llegan */
  var LARGOS = [].slice.call(document.querySelectorAll('.regla [data-corte]')).map(function (b) { return b.getAttribute('data-corte'); });
  /* sombra, medio y brillo de cada tono (sRGB). null = el de la foto */
  var TONOS = {
    negro: [[14, 11, 10], [38, 31, 28], [96, 84, 76]], oscuro: [[20, 12, 8], [60, 37, 25], [134, 96, 70]], castano: null,
    avellana: [[48, 29, 16], [124, 85, 52], [208, 166, 120]], caoba: [[34, 9, 10], [98, 31, 29], [184, 96, 82]], cobrizo: [[58, 20, 8], [150, 62, 26], [230, 146, 88]],
    miel: [[92, 58, 26], [184, 132, 72], [240, 208, 154]], claro: [[112, 76, 38], [208, 164, 102], [252, 230, 184]], platino: [[112, 94, 74], [212, 195, 170], [255, 250, 240]],
    ceniza: [[52, 46, 42], [128, 118, 108], [208, 200, 188]], gris: [[56, 54, 52], [142, 139, 135], [232, 230, 226]], rosa: [[128, 70, 70], [212, 148, 144], [252, 222, 216]]
  };
  var CASTANO = [[30, 15, 9], [92, 52, 32], [190, 132, 94]]; // solo para dibujar su muestra
  var E = { corte: 'bob', base: 'castano', otro: 'miel', modo: 'todo' }; // lo elegido

  var boton = function (attr, v) { return document.querySelector('[' + attr + '="' + v + '"]'); };
  var nombre = function (b) { return b ? b.getAttribute('data-nombre') || b.textContent.trim() : ''; };

  /* ---------------------------------------------------------------- láminas */
  var laminas = {};
  function lamina(c, listo) {
    var l = laminas[c];
    if (l && l.lista) return listo(l);
    if (!l) {
      l = laminas[c] = { img: new Image(), esperan: [], lista: false };
      l.img.decoding = 'async';
      l.img.onload = function () { l.lista = true; l.esperan.splice(0).forEach(function (f) { f(l); }); };
      l.img.onerror = function () { l.esperan = []; delete laminas[c]; espejo.classList.remove('cargando'); };
      l.img.src = 'assets/probador/' + c + '.webp';
    }
    l.esperan.push(listo);
  }

  /* ---------------------------------------------------------------- pintor WebGL */
  var VERT = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  var FRAG = [
    'precision highp float;varying vec2 v;',
    'uniform sampler2D A,B;uniform vec4 pA,pB;',            // lo, hi, arriba, fin
    'uniform vec3 T[12];uniform vec4 I;uniform vec2 M;',     // color de antes (base y otro) y de ahora; I: 1 = el de la foto; M: 0 todo, 1 puntas, 2 mechas
    'uniform float tc,tt,corte;uniform int tipo;',           // avance del tinte, avance del corte, altura de la tijera; 0 quieto, 1 corta, 2 crece
    'float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
    'vec3 li(vec3 c){return pow(c,vec3(2.2));}vec3 sr(vec3 c){return pow(clamp(c,0.,1.),vec3(.4545));}',
    'vec3 grad(vec3 a,vec3 b,vec3 c,float t){return t<.5?mix(a,b,t*2.):mix(b,c,t*2.-1.);}',
    'vec3 pelo(vec3 orig,float t,vec2 u,vec4 p,int k){',
    '  vec3 a=k==0?grad(T[0],T[1],T[2],t):grad(T[6],T[7],T[8],t),b=k==0?grad(T[3],T[4],T[5],t):grad(T[9],T[10],T[11],t);',
    '  float ia=k==0?I.x:I.z,ib=k==0?I.y:I.w,m=k==0?M.x:M.y;a=mix(a,orig,ia);b=mix(b,orig,ib);',
    '  float y=(u.y-p.z)/max(p.w-p.z,.01),w=0.;',
    '  if(m>.5&&m<1.5){w=smoothstep(.40,.92,y+(n(vec2(u.x*46.,u.y*3.))-.5)*.34);}',
    '  else if(m>1.5){float d=u.x+sin(u.y*5.+u.x*3.)*.02;float s=n(vec2(d*74.,u.y*1.3))*.5+n(vec2(d*190.,u.y*2.6))*.5;w=smoothstep(.44,.76,s)*smoothstep(.02,.3,y)*(.5+.42*smoothstep(.0,.8,y));}',
    '  return mix(a,b,w);}',
    'vec4 capa(sampler2D S,vec2 u,vec4 p){',
    '  vec3 c=texture2D(S,vec2(clamp(u.x,.002,.998)*.5,u.y)).rgb;float m=texture2D(S,vec2(.5+clamp(u.x,.002,.998)*.5,u.y)).r;m=smoothstep(.06,.94,m);  float hi=max(c.r,max(c.g,c.b)),sa=(hi-min(c.r,min(c.g,c.b)))/max(hi,.01);m*=1.-smoothstep(.5,.66,hi)*(1.-smoothstep(.26,.42,sa));',
    '  float lum=dot(c,vec3(.2126,.7152,.0722)),t=clamp((lum-p.x)/(p.y-p.x),0.,1.);vec3 o=li(c);',
    '  float y=(u.y-p.z)/max(p.w-p.z,.01),f=mix(-.12,1.3,tc),z=y+(n(vec2(u.x*34.,u.y*5.))-.5)*.2;',
    '  float k=smoothstep(f+.07,f-.07,z);vec3 q=mix(pelo(o,t,u,p,0),pelo(o,t,u,p,1),k);',
    '  if(tc<1.)q*=1.-.42*exp(-pow((z-f)/.055,2.));',        // el borde mojado del tinte
    '  return vec4(mix(o,q,m),m);}',
    'void main(){vec4 b=capa(B,v,pB);vec3 c=b.rgb;',
    '  if(tipo==1){vec4 a=capa(A,v,pA);float r=n(vec2(v.x*13.,2.))*.8+n(vec2(v.x*60.,7.))*.2,e=(h(vec2(floor(v.x*260.),5.))-.5)*.03+(n(vec2(v.x*40.,9.))-.5)*.03;',
    '    float s=clamp(tt*1.75-(1.-v.x)*.55-r*.16,0.,1.);',       // la tijera pasa de derecha a izquierda y cada mechón cae a su tiempo
    '    c=mix(a.rgb,b.rgb,smoothstep(.0,.22,s));',
    '    vec2 u=v-vec2(sin(s*3.+r*6.)*.03*s,s*s*(.72+r*.42));',
    '    if(u.y>corte+e&&u.y<1.){vec4 q=capa(A,u,pA);c=mix(c,q.rgb,q.a*(1.-smoothstep(.55,1.,s)));}}',
    '  else if(tipo==2){vec4 a=capa(A,v,pA);float r=n(vec2(v.x*40.,v.y*4.));float f=mix(pB.z-.12,1.16,tt);',
    '    c=mix(a.rgb,b.rgb,smoothstep(f+.05,f-.05,v.y+(r-.5)*.13));}',
    '  gl_FragColor=vec4(sr(c),1.);}'
  ].join('\n');

  var gl = null, prog = null, U = {}, texturas = {}, hacer2d = false;
  function sombra(tipo, src) { var s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  function arrancaGl() {
    try {
      gl = lienzo.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true });
      if (!gl) throw new Error('sin WebGL');
      prog = gl.createProgram(); gl.attachShader(prog, sombra(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sombra(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      ['A', 'B', 'pA', 'pB', 'T', 'I', 'M', 'tc', 'tt', 'corte', 'tipo'].forEach(function (k) { U[k] = gl.getUniformLocation(prog, k); });
      gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1); texturas = {};
      return true;
    } catch (e) { gl = null; hacer2d = true; return false; }
  }
  function textura(c) {
    if (texturas[c]) return texturas[c];
    var t = texturas[c] = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, laminas[c].img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  var lin = function (v) { return Math.pow(v / 255, 2.2); };
  function plano(nom) { var t = TONOS[nom] || CASTANO, o = []; t.forEach(function (c) { c.forEach(function (v) { o.push(lin(v)); }); }); return o; }
  var MODOS = { todo: 0, puntas: 1, mechas: 2 };
  var par = function (c) { var k = CORTES[c]; return [k.lo, k.hi, k.arriba, k.fin]; };

  /* V: lo que se está viendo; durante una animación mezcla lo de antes y lo de ahora */
  var V = { de: 'bob', a: 'bob', tt: 1, tipo: 0, corte: 0.7, tc: 1, antes: null, ahora: null };
  function mide() {
    var r = lienzo.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2), w = Math.min(900, Math.round(r.width * d)) || 600;
    espejo.style.setProperty('--ancho-espejo', Math.round(r.width) + 'px');
    if (lienzo.width !== w) { lienzo.width = w; lienzo.height = Math.round(w * 4 / 3); }
  }
  function pinta() {
    if (!laminas[V.a] || !laminas[V.a].lista) return;
    if (hacer2d) return pinta2d();
    gl.viewport(0, 0, lienzo.width, lienzo.height);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, textura(laminas[V.de] && laminas[V.de].lista ? V.de : V.a));
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, textura(V.a));
    gl.uniform4fv(U.pA, par(V.de)); gl.uniform4fv(U.pB, par(V.a));
    var x = V.antes, y = V.ahora;
    gl.uniform3fv(U.T, new Float32Array(plano(x.base).concat(plano(x.otro), plano(y.base), plano(y.otro))));
    gl.uniform4f(U.I, +!TONOS[x.base], +!TONOS[x.otro], +!TONOS[y.base], +!TONOS[y.otro]);
    gl.uniform2f(U.M, MODOS[x.modo], MODOS[y.modo]);
    gl.uniform1f(U.tc, V.tc); gl.uniform1f(U.tt, V.tt); gl.uniform1f(U.corte, V.corte); gl.uniform1i(U.tipo, V.tt < 1 ? V.tipo : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  /* sin WebGL: el mismo tinte (todo el pelo o puntas), hecho una vez por elección y sin animar */
  function pinta2d() {
    var g = lienzo.getContext('2d'); if (!g) return;
    var w = lienzo.width = 450, h = lienzo.height = 600, l = laminas[V.a].img, k = CORTES[V.a], s = V.ahora, i;
    g.drawImage(l, 900, 0, 900, 1200, 0, 0, w, h); var m = g.getImageData(0, 0, w, h).data;
    g.drawImage(l, 0, 0, 900, 1200, 0, 0, w, h); var f = g.getImageData(0, 0, w, h), d = f.data;
    var color = function (nom, t, c, o) { var q = TONOS[nom]; if (!q) return o; return t < 0.5 ? q[0][c] + (q[1][c] - q[0][c]) * t * 2 : q[1][c] + (q[2][c] - q[1][c]) * (t * 2 - 1); };
    for (i = 0; i < d.length; i += 4) {
      var a = m[i] / 255; if (a < 0.05) continue;
      var lum = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255, t = Math.max(0, Math.min(1, (lum - k.lo) / (k.hi - k.lo)));
      var y = (Math.floor(i / 4 / w) / h - k.arriba) / (k.fin - k.arriba), z = s.modo === 'puntas' ? Math.max(0, Math.min(1, (y - 0.4) / 0.5)) : s.modo === 'mechas' ? (Math.sin((i / 4 % w) * 0.55) > 0.45 ? 0.8 : 0) : 0;
      for (var c = 0; c < 3; c++) { var o = d[i + c], b = color(s.base, t, c, o), e = color(s.otro, t, c, o); d[i + c] = o + (b + (e - b) * z - o) * a; }
    }
    g.putImageData(f, 0, 0);
  }

  /* ---------------------------------------------------------------- animación (solo mientras dura) */
  var anda = 0, mov = { corte: null, tinte: null };
  var suave = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  function bucle(t) {
    var sigue = false;
    if (mov.corte) { var a = Math.min(1, (t - mov.corte.t0) / mov.corte.dura); V.tt = mov.corte.lineal ? a : suave(a); if (a < 1) sigue = true; else { mov.corte = null; V.de = V.a; V.tipo = 0; } }
    if (mov.tinte) { var b = Math.min(1, (t - mov.tinte.t0) / mov.tinte.dura); V.tc = b < 1 ? 1 - Math.pow(1 - b, 1.6) : 1; if (b < 1) sigue = true; else { mov.tinte = null; V.antes = V.ahora; } }
    pinta();
    anda = sigue ? requestAnimationFrame(bucle) : 0;
  }
  function anima() { if (!anda) anda = requestAnimationFrame(bucle); }
  var ahoraMs = function () { return performance.now(); };

  function estadoColor() { return { base: E.base, otro: E.otro, modo: E.modo }; }
  function tine() {
    V.antes = V.ahora || estadoColor(); V.ahora = estadoColor();
    if (calma.matches || hacer2d || !espejo.classList.contains('listo')) { V.antes = V.ahora; V.tc = 1; pinta(); return; }
    V.tc = 0; mov.tinte = { t0: ahoraMs(), dura: 1050 }; anima();
  }
  var pedido = 0;
  function corta(c) {
    var yo = ++pedido, antes = V.a;
    if (c === antes) { colocaTijera(c); return; }
    espejo.classList.add('cargando');
    lamina(c, function () {
      if (yo !== pedido) return;
      espejo.classList.remove('cargando');
      var esCorte = LARGOS.indexOf(c) >= 0 && CORTES[c].fin < CORTES[antes].fin - 0.02;
      V.de = antes; V.a = c; V.tipo = esCorte ? 1 : 2; V.corte = CORTES[c].fin - 0.03;
      colocaTijera(c);
      if (calma.matches || hacer2d) { V.tt = 1; V.de = c; pinta(); return; }
      V.tt = 0; mov.corte = { t0: ahoraMs(), dura: esCorte ? 1250 : 900, lineal: esCorte };
      if (esCorte) { espejo.classList.remove('tijeretazo'); void espejo.offsetWidth; espejo.classList.add('tijeretazo'); }
      anima();
    });
  }

  /* ---------------------------------------------------------------- la tijera: un deslizador vertical de verdad (también con teclado) */
  var MIN = 34, MAX = 100;
  tijera.min = MIN; tijera.max = MAX;
  var pct = function (c) { return Math.round(CORTES[c].fin * 100); };
  function cercano(v) { return LARGOS.reduce(function (m, c) { return Math.abs(pct(c) - v) < Math.abs(pct(m) - v) ? c : m; }, LARGOS[0]); }
  function ponLinea(v) {
    var c = cercano(v), b = boton('data-corte', c);
    espejo.style.setProperty('--corte', (v - 3) + '%');
    etq.textContent = nombre(b);
    tijera.setAttribute('aria-valuetext', nombre(b) + ', ' + (b.getAttribute('data-altura') || ''));
  }
  function colocaTijera(c) {
    var suelto = LARGOS.indexOf(c) >= 0;
    espejo.classList.toggle('con-peinado', !suelto);
    if (suelto) { tijera.value = pct(c); ponLinea(pct(c)); }
  }
  tijera.addEventListener('input', function () { espejo.classList.add('midiendo'); ponLinea(+tijera.value); });
  tijera.addEventListener('change', function () { espejo.classList.remove('midiendo'); elige('data-corte', cercano(+tijera.value)); });
  tijera.addEventListener('keydown', function (e) {
    var d = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1, Home: -99, End: 99 }[e.key];
    if (!d) return;
    e.preventDefault();
    var i = Math.max(0, Math.min(LARGOS.length - 1, LARGOS.indexOf(cercano(+tijera.value)) + d));
    elige('data-corte', LARGOS[i]);
  });

  /* ---------------------------------------------------------------- elegir */
  function fraseColor() {
    var b = nombre(boton('data-tono', E.base)), o = nombre(boton('data-tono', E.otro)).toLowerCase();
    return E.modo === 'todo' || E.base === E.otro ? b : b + (E.modo === 'puntas' ? ' con puntas en ' : ' con mechas en ') + o;
  }
  function cuenta() {
    var bc = boton('data-corte', E.corte), n = nombre(bc), f = fraseColor();
    txt.textContent = n + ' · ' + f;
    var bt = boton('data-tono', E.modo === 'todo' ? E.base : E.otro), d = bt && bt.getAttribute('data-como');
    if (d) { var sm = document.createElement('small'); sm.textContent = d; txt.appendChild(sm); }
    lienzo.setAttribute('aria-label', 'Maniquí de cerámica peinado: ' + n.toLowerCase() + ', color ' + f.toLowerCase());
    document.dispatchEvent(new CustomEvent('attrezzo:probador', { detail: { corte: E.corte, tono: E.base, nombre: n, color: f } }));
  }
  function marca(attr, v) { [].forEach.call(document.querySelectorAll('[' + attr + ']'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute(attr) === v)); }); }
  function elige(attr, v) {
    empieza(); /* por si se pulsa (o lo hace el asistente) antes de llegar al probador */
    if (attr === 'data-corte') { E.corte = v; marca(attr, v); corta(v); }
    else if (attr === 'data-tono') { if (E.modo === 'todo') E.base = v; else E.otro = v; marca(attr, v); tine(); }
    else {
      E.modo = v; marca('data-modo', v);
      if (v !== 'todo' && E.otro === E.base) E.otro = E.base === 'miel' ? 'platino' : 'miel';
      marca('data-tono', v === 'todo' ? E.base : E.otro); tine();
    }
    cuenta();
  }
  ['data-corte', 'data-tono', 'data-modo'].forEach(function (attr) {
    [].forEach.call(document.querySelectorAll('[' + attr + ']'), function (b) { b.addEventListener('click', function () { elige(attr, b.getAttribute(attr)); }); });
  });

  /* carta de color: cada muestra es un mechón dibujado con sus tres tonos */
  function muestra(cv, nom) {
    var w = cv.width, h = cv.height, g = cv.getContext('2d'), t = TONOS[nom] || CASTANO, s = 11, i;
    var az = function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
    var rgb = function (c, k) { return 'rgb(' + c.map(function (v) { return Math.min(255, Math.round(v * k)); }).join(',') + ')'; };
    var tira = function (a, b, c) { var q = g.createLinearGradient(0, 0, w * 0.2, h); q.addColorStop(0, rgb(a, 0.9)); q.addColorStop(0.3, rgb(c, 1)); q.addColorStop(0.5, rgb(b, 0.95)); q.addColorStop(0.75, rgb(c, 0.92)); q.addColorStop(1, rgb(b, 0.9)); return q; };
    var capas = [tira(t[0], t[0], t[1]), tira(t[0], t[1], t[1]), tira(t[1], t[1], t[2])];
    g.lineCap = 'round';
    for (i = 0; i < 150; i++) {
      var k = i < 60 ? 0 : i < 115 ? 1 : 2, u = az(), x = w * (0.2 + u * 0.6), fin = h * (0.9 + az() * 0.09 - Math.abs(u - 0.5) * 0.1), a = (u - 0.5) * w * 0.34;
      g.beginPath(); g.moveTo(w / 2 + (x - w / 2) * 0.55, h * 0.03);
      g.bezierCurveTo(x, h * 0.3, x + a + w * 0.06, h * 0.6, x + a * 0.5 + (az() - 0.5) * w * 0.08, fin);
      g.lineWidth = k === 0 ? 3.4 : k === 1 ? 1.7 : 1.1; g.strokeStyle = capas[k]; g.stroke();
    }
  }
  [].forEach.call(document.querySelectorAll('canvas[data-muestra]'), function (cv) { cv.width = 88; cv.height = 128; muestra(cv, cv.getAttribute('data-muestra')); });

  /* ---------------------------------------------------------------- la ficha: una imagen que se queda quien la pide */
  var guarda = document.getElementById('guardaFicha');
  if (guarda) guarda.addEventListener('click', function () {
    V.tc = 1; V.tt = 1; mov.corte = mov.tinte = null; V.de = V.a; V.antes = V.ahora; pinta();
    var c = document.createElement('canvas'), g = c.getContext('2d'), W = c.width = 1080, H = c.height = 1500, r = 330, x = 210, y = 90, w = 660, h = 880;
    g.fillStyle = '#f7f1e8'; g.fillRect(0, 0, W, H);
    g.save(); g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + r); g.arc(x + r, y + r, r, Math.PI, 0); g.lineTo(x + w, y + h); g.closePath(); g.clip(); g.drawImage(lienzo, x, y, w, h); g.restore();
    g.lineWidth = 10; g.strokeStyle = '#5b3a26'; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + r); g.arc(x + r, y + r, r, Math.PI, 0); g.lineTo(x + w, y + h); g.closePath(); g.stroke();
    g.textAlign = 'center'; g.fillStyle = '#3a2a1e'; g.font = '600 78px Fraunces, Georgia, serif'; g.fillText(nombre(boton('data-corte', E.corte)), W / 2, 1100);
    g.fillStyle = '#6a5444'; g.font = '400 42px "Source Sans 3", sans-serif'; g.fillText(fraseColor(), W / 2, 1164);
    g.fillStyle = '#3a2a1e'; g.font = '600 40px Fraunces, Georgia, serif'; g.fillText("Attrezzo'S · 949 20 21 68", W / 2, 1290);
    g.fillStyle = '#6a5444'; g.font = '400 28px "Source Sans 3", sans-serif'; g.fillText('Una idea para enseñar en el salón. Imagen orientativa creada con IA.', W / 2, 1346); g.fillText('Propuesta de ImpactWere, no es la web oficial.', W / 2, 1386);
    c.toBlob(function (b) {
      if (!b) return;
      var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'mi-idea-attrezzos.png'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      var s = guarda.querySelector('span'), t = s.textContent; s.textContent = 'Guardada en tus descargas'; setTimeout(function () { s.textContent = t; }, 2400);
    }, 'image/png');
  });

  /* ---------------------------------------------------------------- arranque: solo al acercarse al probador */
  var empezado = false;
  function empieza() {
    if (empezado) return;
    empezado = true;
    arrancaGl(); V.antes = V.ahora = estadoColor(); mide();
    lamina('bob', function () { pinta(); espejo.classList.add('listo'); });
    colocaTijera(E.corte); cuenta();
    addEventListener('resize', function () { mide(); pinta(); });
    lienzo.addEventListener('webglcontextlost', function (e) { e.preventDefault(); espejo.classList.remove('listo'); });
    lienzo.addEventListener('webglcontextrestored', function () { arrancaGl(); pinta(); espejo.classList.add('listo'); });
    /* los vecinos de largo se piden cuando el navegador está libre: así el primer tijeretazo sale al momento */
    (window.requestIdleCallback || function (f) { setTimeout(f, 700); })(function () { ['pixie', 'corto', 'lob'].forEach(function (c) { if (CORTES[c]) lamina(c, function () {}); }); });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); empieza(); } }, { rootMargin: '900px 0px' });
    io.observe(espejo);
  } else empieza();
  window.attrezzoProbador = { estado: E, visto: V, quieto: function () { return !anda; }, dibuja: function (tt, tipo, tc) { V.tt = tt; V.tipo = tipo; V.tc = tc; pinta(); }, webgl: function () { return !!gl; } };
})();
