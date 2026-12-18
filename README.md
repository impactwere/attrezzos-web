# Attrezzo'S · Propuesta de web

Propuesta de ImpactWere para la **Peluquería Attrezzo'S** (C. de Jorge Luis Borges, 16 · 19004 Guadalajara · 949 20 21 68).
**No es la web oficial.** Web informativa de una sola página, sin asistente, sin formularios y sin dependencias: HTML, CSS y un
poco de JavaScript. Publicada en https://impactwere.com/attrezzos-web/ (GitHub Pages, rama `main`).

## Qué tiene

- Portada con el nombre, el teléfono y un cartel de «Abierto ahora / Cerrado ahora» calculado con la hora de Madrid.
- Cinta con los datos del salón que se desplaza, galería de cinco ilustraciones, «Pedir cita» en tres pasos (llamar, contarlo, venir),
  horario con el día de hoy marcado y un cartel colgante de «Abierto / Cerrado», la valoración de Google (4,6 con 88 reseñas, con enlace a sus reseñas,
  fecha de consulta y aviso de que no las comprobamos; ninguna opinión copiada ni inventada) y dónde estamos (cómo reconocer la
  fachada, «Cómo llegar» y un **plano** que se ve al entrar y, al pulsarlo, abre su ficha en Google Maps en otra pestaña).
- En el pie, «Sobre esta página» (`#esta-pagina`): quién la publica, de dónde salen los datos, que no usa cookies, el único
  contacto con terceros (los enlaces a Google Maps, solo si se pulsan), origen de imágenes, plano y letras, y la fecha.
- En el móvil, barra fija abajo: Llamar · Horario · Cómo llegar.
- Movimiento (sello giratorio de la portada, cinta y cartel): se para entero si el visitante pide «reducir movimiento».

Los datos salen de su ficha de Google, salvo los nombres del equipo (Nuria y Raquel, al frente del salón), que nos ha dado
ImpactWere. **No hay** servicios, precios, más empleadas, redes ni WhatsApp: no se tienen.

**Estilo:** claro y limpio (blanco cálido, verde salvia suave y dorado). Los colores están todos en las variables de arriba
de `css/sitio.css`. Las ilustraciones van en la misma paleta; la fachada no, porque el local de verdad es oscuro.

## Añadir a alguien al equipo

En `index.html`, dentro de `<ul class="equipo-lista">`, copiar un `<li class="persona">` y cambiar la inicial del círculo,
el nombre y el cargo (por ejemplo «Estilista»). Las tarjetas se colocan solas en filas. Si llegan fotos de cada persona,
cambiar el `<span class="monograma">` por un `<img>` redondo (y pedir su permiso de imagen por escrito). Antes de publicar
el nombre de una empleada, que el salón confirme que está de acuerdo.

## El plano (mapa que se ve sin cargar Google)

`assets/img/mapa.webp` (1200 × 720) es una imagen fija de OpenStreetMap (licencia ODbL: la atribución tiene que seguir bajo el
plano) guardada en la web, envuelta en un enlace (`.mapa-enlace`) a la ficha del salón en Google Maps, que se abre en otra
pestaña. Así se ve un mapa nada más llegar y no se carga nada de Google hasta que la persona pulsa. Está centrada en las
coordenadas que da Google para el local (40,6296875, −3,1815648; OpenStreetMap no tiene el número 16) y la punta del marcador
`.mapa-pin` está en el centro exacto: si se cambia la imagen, el local tiene que quedar en el centro. No se incrusta el mapa de
Google en la página: mandaría la IP del visitante a Google y pondría sus cookies sin permiso previo (LSSI art. 22.2; rúbrica 1.4
y 5). Por eso la CSP lleva `frame-src 'none'`.

## Cambiar las imágenes por las fotos del salón

Las imágenes de `assets/img/` son **ilustraciones provisionales** dibujadas para la propuesta (SVG, sin personas ni marcas).
Cuando el cliente mande sus fotos:

| Archivo actual | Dónde sale | Foto que pedir | Formato recomendado |
|---|---|---|---|
| `assets/img/portada.svg` | Portada (arco grande) | Un puesto del salón: espejo y sillón | Vertical 4:5, 1000 × 1250 |
| `assets/img/secador.svg` | Portada (tarjeta pequeña) y galería («El secado») | Secador y cepillos, o un peinado terminado | Horizontal 4:3, 1200 × 900 |
| `assets/img/lavacabezas.svg` | Galería, foto alta («El lavado») | El lavacabezas | Vertical 4:5, 1000 × 1250 |
| `assets/img/tijeras.svg` | Galería, foto ancha («El oficio») | Las manos trabajando, o herramientas | Horizontal 4:3, 1200 × 900 |
| `assets/img/color.svg` | Galería («El color») | Un trabajo de color o peinado (con permiso de quien sale) | Horizontal 4:3, 1200 × 900 |
| `assets/img/estanteria.svg` | Galería, foto ancha («Los detalles») | Estantería o mostrador (sin marcas de productos a la vista) | Horizontal 4:3, 1200 × 900 |
| `assets/img/fachada.svg` | Dónde estamos | La fachada de día | Horizontal 3:2, 1200 × 800 |

En la galería, las fotos altas y anchas se recortan para llenar su hueco: si una sale mal encuadrada, ajustar
`object-position` en `css/sitio.css` (`.galeria .g-alta img`). Si cambia la de la portada, rehacer la imagen para compartir
con `CHROME=<chrome.exe> node pruebas/imagenes.mjs`.

Pasos:

1. Convertir cada foto a WebP de calidad 80 y menos de 250 KB, por ejemplo `assets/img/portada.webp`
   (con Pillow: `Image.open(f).convert("RGB").resize((1000, 1250)).save("portada.webp", quality=80)`).
2. En `index.html`, cambiar en su `<img>` el `src` (de `.svg` a `.webp`), el `width`/`height` si cambian las medidas y el `alt`
   (que describa la foto real). Todas las rutas están en `index.html` y en ningún sitio más (la portada, también en el `preload` de la cabecera).
3. Quitar «Imágenes ilustrativas…» (`.nota-fotos` en «El salón») y la frase del pie que dice lo mismo, y cambiar en
   «Sobre esta página» el párrafo de imágenes (de quién son las fotos) y la fecha de «Última actualización».
4. Borrar los `.svg` que ya no se usen, pasar las pruebas y hacer commit y push.

Antes de subirlas: que el cliente declare por escrito que las fotos son suyas (o tiene licencia) y, si sale alguien
reconocible, el permiso por escrito de esa persona (rúbrica 1.5; modelo en `../Contrato_y_documentación/`). Nada de fotos
sacadas de Google o de otras webs, ni con marcas de productos sin permiso del fabricante.

## Cambiar otros datos

- **Horario**: tres sitios en `index.html` y uno en JS: la tabla `#tablaHorario`, el JSON-LD (`openingHoursSpecification`) y
  `HORARIO` en `js/sitio.js` (lo usa el cartel de «Abierto ahora»). La prueba `recorridos.mjs` comprueba la tabla y el cartel.
- **Teléfono, dirección y valoración**: en `index.html` (texto y JSON-LD). La nota de Google cambia con el tiempo: revisarla antes de enseñar la web.
- **Colores y letras**: variables al principio de `css/sitio.css`. Letras (Instrument Serif y Manrope) servidas desde `fuentes-web/`;
  si se cambian, poner el `<link>` de Google Fonts y lanzar `python Plantillas/Herramientas_comunes/fuentes_locales.py` desde la carpeta de trabajo.

## Lo legal (propuesta publicada en nuestro dominio)

`noindex, nofollow`; aviso de propuesta arriba y en el pie; enlaces a privacidad, cookies y aviso legal de impactwere.com;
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
