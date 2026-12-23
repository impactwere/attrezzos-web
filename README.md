# Attrezzo'S · Propuesta de web

Propuesta de ImpactWere para la **Peluquería Attrezzo'S** (C. de Jorge Luis Borges, 16 · 19004 Guadalajara · 949 20 21 68).
**No es la web oficial.** Web de una sola página, sin formularios: HTML, CSS y JavaScript propio, sin librerías. Publicada en https://impactwere.com/attrezzos-web/ (GitHub Pages, rama `main`).

## Qué tiene

- Portada partida: el nombre grande, «Abierto ahora / Cerrado ahora» calculado con la hora de Madrid, Llamar y Cómo llegar,
  la nota de Google y una foto alta con arco.
- «El salón» (el equipo: Nuria y Raquel), «Pedir cita es una llamada» (tres pasos), horario con el día de hoy marcado,
  la valoración de Google (4,6 con 88 reseñas, con enlace y fecha; ninguna opinión copiada ni inventada), dónde estamos
  (fachada, «Cómo llegar» y un **plano** OpenStreetMap que abre Google Maps) y preguntas frecuentes (con FAQPage JSON-LD).
- **Probador de cortes** (`#probador`): fotos de un maniquí con once cortes y cinco colores. No usa la cámara ni fotos del
  visitante y no guarda nada. Es una guía para hablar de ideas, **no** una lista de servicios. Detalle en `DESIGN.md`.
- **Asistente automático** (`js/asistente.js`), abajo a la derecha: reglas fijas, sin IA ni red. Responde horario, dirección,
  teléfono, cómo pedir cita, el probador y el equipo; precios y servicios: «pregúntalo al llamar». Pedir una persona da el
  teléfono. No guarda la conversación (ni cookies, ni localStorage, ni sessionStorage).
- Llamar y Cómo llegar abren antes un **diálogo** con el número o la dirección, el horario de hoy y «Copiar».
- En el pie, «Sobre esta página» (`#esta-pagina`) y `privacidad.html`. `404.html` propia.
- En el móvil, barra fija abajo: Llamar · Cómo llegar · Dudas. Con «reducir movimiento» no se mueve nada.

Los datos salen de su ficha de Google, salvo los nombres del equipo (Nuria y Raquel, al frente del salón), que nos ha dado
ImpactWere. **No hay** servicios, precios, más empleadas, redes ni WhatsApp: no se tienen.

**Estilo:** «Cálido artesanal», elegido en el selector de estilos (crema, tinta marrón y terracota; Fraunces y Source Sans 3).
Todo en `DESIGN.md` y en las variables de arriba de `css/sitio.css`.

## Añadir a alguien al equipo

En `index.html`, dentro de `<ul class="equipo-lista">`, copiar un `<li class="persona">` y cambiar la inicial del círculo,
el nombre y el cargo (por ejemplo «Estilista»). Las tarjetas se colocan solas en filas. Si llegan fotos de cada persona,
cambiar el `<span class="monograma">` por un `<img>` redondo (y pedir su permiso de imagen por escrito). Antes de publicar
el nombre de una empleada, que el salón confirme que está de acuerdo.

El apartado «Mis profesionales» (`#profesionales`) lleva las fotos de `assets/equipo/` y una ficha por persona. Por orden:
Andrea, Nuria, Raquel y Ángela. Los textos son **provisionales** (23-12-2026): cambiar el `<p>` de cada `<li class="profesional">`. Publicar esas
fotos exige el permiso de imagen por escrito de las cuatro.

## El plano (mapa que se ve sin cargar Google)

`assets/img/mapa.webp` (1200 × 720) es una imagen fija de OpenStreetMap (licencia ODbL: la atribución tiene que seguir bajo el
plano) guardada en la web, envuelta en un enlace (`.mapa-enlace`) a la ficha del salón en Google Maps, que se abre en otra
pestaña. Así se ve un mapa nada más llegar y no se carga nada de Google hasta que la persona pulsa. Está centrada en las
coordenadas que da Google para el local (40,6296875, −3,1815648; OpenStreetMap no tiene el número 16) y la punta del marcador
`.mapa-pin` está en el centro exacto: si se cambia la imagen, el local tiene que quedar en el centro. No se incrusta el mapa de
Google en la página: mandaría la IP del visitante a Google y pondría sus cookies sin permiso previo (LSSI art. 22.2; rúbrica 1.4
y 5). Por eso la CSP lleva `frame-src 'none'`.

## Cambiar las imágenes por las fotos del salón

Las fotos de `assets/foto/` son **imágenes creadas con IA** (Dreamina, Seedream 5.0 Flash) para la propuesta, sin personas
ni marcas; los originales están en `../Imágenes/dreamina/`. La web lo dice en la portada, en «Sobre esta página» y en
`privacidad.html`. Cuando el cliente mande sus fotos:

| Archivo actual | Dónde sale | Foto que pedir | Formato |
|---|---|---|---|
| `assets/foto/portada.webp` (+ `-640`) | Portada | Manos trabajando un pelo, sin cara, vertical | 3:4, 960 × 1280 |
| `assets/foto/puesto.webp` (+ `-720`) | «El salón» | Un puesto con su espejo | 3:2, 1200 × 800 |
| `assets/foto/lavacabezas-720.webp` | «El salón» | El lavacabezas | 3:2, 720 × 480 |
| `assets/foto/corte-detalle.webp` (+ `-720`) | «Pedir cita» | Manos cortando | 3:2, 1200 × 800 |
| `assets/foto/utensilios.webp` (+ `-720`) | «Horario» | Tijeras, peines y útiles desde arriba | 3:2, 1000 × 666 |

Pasos:

1. Exportar a WebP de calidad 80 con las medidas de la tabla (ffmpeg: `ffmpeg -i foto.jpg -vf scale=1600:-2 -quality 80 salon.webp`).
2. Cambiar el `alt` de cada `<img>` en `index.html` para que describa la foto real.
3. Cambiar «Imágenes creadas con IA» del pie y el párrafo de imágenes de «Sobre esta página» y de
   `privacidad.html#creditos`, con la fecha de «Última actualización».
4. Rehacer la imagen para compartir: `CHROME=<chrome.exe> node pruebas/imagenes.mjs`. Pasar las pruebas y hacer commit y push.

## Cambiar otros datos

- **Horario**: tres sitios en `index.html` y uno en JS: la tabla `#tablaHorario`, el JSON-LD (`openingHoursSpecification`) y
  `HORARIO` en `js/sitio.js` (lo usa el cartel de «Abierto ahora»). La prueba `recorridos.mjs` comprueba la tabla y el cartel.
- **Teléfono, dirección y valoración**: en `index.html` (texto y JSON-LD). La nota de Google cambia con el tiempo: revisarla antes de enseñar la web.
- **Colores y letras**: variables al principio de `css/sitio.css` (ver `DESIGN.md`). Letras (Fraunces y Source Sans 3) servidas desde
  `fuentes-web/` con su `letras-*.css`; si se cambian, poner el `<link>` de Google Fonts y lanzar
  `python Plantillas/Herramientas_comunes/fuentes_locales.py` desde la carpeta de trabajo.
- **Cortes y colores del probador**: un corte nuevo es una foto más en `../Imágenes/dreamina/probador/` → `python ../3D_probador/colores.py ../Imágenes/dreamina/probador assets/probador` y un chip `data-corte` en `index.html`; los tonos están en `colores.py` y en las muestras `.m-*` de `css/sitio.css`.
- **Asistente**: respuestas en `responder()` de `js/asistente.js`. Solo con datos de la página; si cambia el horario o el teléfono, cambiarlo también ahí.

## Lo legal (propuesta publicada en nuestro dominio)

`noindex, nofollow`; aviso de propuesta arriba y en el pie; `privacidad.html` propia y enlaces a privacidad, cookies y aviso legal de impactwere.com;
letras propias con su licencia (`fuentes-web/OFL.txt`); plano propio que enlaza a Google Maps (nada de Google incrustado);
sin cookies ni almacenamiento; política de seguridad (CSP) que solo
deja cargar lo de la propia web; protección contra marcos ajenos (`js/marco.js`). Por la CSP,
nada de `<script>` ni `style="…"` en línea. La rúbrica rellena está en `../Contrato_y_documentación/`.

## Comprobaciones

```
python pruebas/servidor.py . 8801
node pruebas/revisar.mjs . --todo
node pruebas/seguridad.mjs                       (con la web publicada: node pruebas/seguridad.mjs https://impactwere.com/attrezzos-web)
CHROME=<chrome.exe> node pruebas/barrido.mjs http://127.0.0.1:8801 --anchos 320,360,390,768,1366,1920
CHROME=<chrome.exe> node pruebas/recorridos.mjs http://127.0.0.1:8801
CHROME=<chrome.exe> node pruebas/foco.mjs http://127.0.0.1:8801
node pruebas/seo.mjs                             (posicionamiento en Google: 50 comprobaciones)
CHROME=<chrome.exe> node pruebas/velocidad.mjs http://127.0.0.1:8801 --movil
```

Antes de cada push, también las comprobaciones comunes de las webs: `node ../../../context/04_Pruebas_y_simulaciones/revisar-todo.mjs .`
(lista de publicación, CSP y aviso, asistente, accesibilidad con axe-core y ruido visual; axe-core se instala con `npm i -g axe-core`).

**Seguridad según el Protocolo de seguridad de ImpactWere** (`Recursos_ImpactWere/Documentos/seguridad.md`, niveles A y B, porque
lleva asistente en el navegador). `pruebas/seguridad.mjs` comprueba:

- En cada página, la CSP mínima completa, sin `unsafe-inline`, `unsafe-eval` ni comodines.
- La página legal (`privacidad.html`) no ejecuta ningún script (`script-src 'none'`): el paso a https ya lo hace el servidor.
- Las demás páginas llevan `js/marco.js` (protección contra marcos), meta referrer restrictiva y `noopener` en los enlaces a otra pestaña.
- Busca claves en todos los archivos **y en todo el historial** de git. Si `gitleaks` está instalado, lo pasa también; el protocolo
  lo pide antes de publicar.
- Si algún script guarda algo en el navegador, `privacidad.html` debe tener la tabla de lo que se guarda.
- Avisa de las librerías que se publican sin usarse.
- Con la dirección: los archivos internos dan 404 (también `DESIGN.md`, `_config.yml`, `.env` y `.git/`), una dirección inexistente
  da 404, http lleva a https desde el servidor y cada página responde con su CSP.

Salen de las pruebas de impactwere.com (`Recursos_ImpactWere/WEB_impactwere.github.io/pruebas/`). Las de navegador usan el
`puppeteer-core` de la instalación global de `hyperframes`. Nada sale a internet: el barrido corta todo lo que no es la propia web.

## Posicionamiento en Google (SEO)

Ya está hecho y lo comprueba `pruebas/seo.mjs`:

- Título y descripción con «peluquería», «Guadalajara» y el nombre, y un solo `h1`. Dirección canónica y `og:url`.
- Datos estructurados `HairSalon` con dirección, coordenadas de su ficha, teléfono, horario y enlace al mapa. Todo coincide con lo que se ve en la página (Google lo compara).
- La nota de 4,6 **no** va en los datos estructurados: Google no permite marcar reseñas sacadas de otra web, y hacerlo puede costar una penalización. Se enseña en la página con su enlace.
- Vista previa al compartir por WhatsApp o redes (`assets/compartir.jpg`, 1200 × 630) e iconos PNG para el móvil. Si cambia la foto de la portada, se rehacen con `CHROME=<chrome.exe> node pruebas/imagenes.mjs` (`--oficial` quita la línea «Propuesta…»).
- Velocidad: la portada pinta en menos de 1 s con la CPU frenada como un móvil modesto y no salta nada (CLS 0). Las letras principales y la imagen de la portada se piden primero.

**Mientras sea propuesta lleva `noindex`, así que Google no la enseña** (lo exige la rúbrica legal). El día que sea su web, para que posicione:

1. Su dominio (p. ej. `attrezzos.es`): un archivo `CNAME` y cambiar `https://impactwere.com/attrezzos-web/` por el dominio nuevo en `index.html` (canónica, `og:url`, `og:image`, JSON-LD).
2. Quitar `noindex, nofollow` (dejar `<meta name="robots" content="index, follow">`) y el aviso de propuesta, y poner su aviso legal y su privacidad (los enlaces a impactwere.com/legal.html dejan de valer).
3. Crear `sitemap.xml` (la página y la fecha) y `robots.txt` con `Sitemap: https://<dominio>/sitemap.xml`. Rehacer la imagen con `node pruebas/imagenes.mjs --oficial`.
4. `node pruebas/seo.mjs --oficial https://<dominio>/` en verde.
5. Lo que más pesa en Google para un negocio local está **fuera de la web**: en su **Perfil de Empresa de Google**, poner esta web como sitio web, completar categorías y servicios, subir fotos y contestar las reseñas. Alta en Google Search Console con el sitemap. El nombre, la dirección y el teléfono deben estar escritos igual en la web, en Google y en cualquier directorio.
6. Lo que daría más contenido para buscar («mechas en Guadalajara», «corte de hombre»…): servicios y precios. Hoy no los tenemos: hay que pedírselos, no inventarlos.

## Por confirmar con el negocio

Servicios y precios, fotos propias, nombres del resto del equipo, redes sociales, WhatsApp, cómo reservan hoy, logotipo y colores, años
abiertos y especialidades. Antes de que sea su web oficial: dominio, textos legales propios (su aviso legal y privacidad) y
quitar el aviso de propuesta y el `noindex` solo con su autorización.
