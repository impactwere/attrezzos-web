# Attrezzo'S · Propuesta de web

Propuesta de ImpactWere para la **Peluquería Attrezzo'S** (C. de Jorge Luis Borges, 16 · 19004 Guadalajara · 949 20 21 68).
**No es la web oficial.** Web informativa de una sola página, sin asistente, sin formularios y sin dependencias: HTML, CSS y un
poco de JavaScript. Publicada en https://impactwere.com/attrezzos-web/ (GitHub Pages, rama `main`).

## Qué tiene

- Portada con el nombre, el teléfono y un cartel de «Abierto ahora / Cerrado ahora» calculado con la hora de Madrid.
- El salón (galería), horario con el día de hoy marcado, la valoración de Google (4,6 con 88 reseñas, con enlace a sus reseñas;
  ninguna opinión copiada ni inventada) y dónde estamos (cómo reconocer la fachada, «Cómo llegar» y mapa a demanda).
- En el móvil, barra fija abajo: Llamar · Horario · Cómo llegar.

Todos los datos salen de su ficha de Google. **No hay** servicios, precios, nombres del equipo, redes ni WhatsApp: no se tienen.

## Cambiar las imágenes por las fotos del salón

Las imágenes de `assets/img/` son **ilustraciones provisionales** dibujadas para la propuesta (SVG, sin personas ni marcas).
Cuando el cliente mande sus fotos:

| Archivo actual | Dónde sale | Foto que pedir | Formato recomendado |
|---|---|---|---|
| `assets/img/portada.svg` | Portada (arco grande) y tercera foto de la galería («Tu sitio») | Un puesto del salón: espejo y sillón | Vertical 4:5, 1000 × 1250 |
| `assets/img/tijeras.svg` | Galería, foto grande («El oficio») | Las manos trabajando, o herramientas | Horizontal 4:3, 1200 × 900 |
| `assets/img/color.svg` | Galería («El color») | Un trabajo de color o peinado (con permiso de quien sale) | Horizontal 4:3, 1200 × 900 |
| `assets/img/fachada.svg` | Dónde estamos | La fachada de día | Horizontal 3:2, 1200 × 800 |

Pasos:

1. Convertir cada foto a WebP de calidad 80 y menos de 250 KB, por ejemplo `assets/img/portada.webp`
   (con Pillow: `Image.open(f).convert("RGB").resize((1000, 1250)).save("portada.webp", quality=80)`).
2. En `index.html`, cambiar en su `<img>` el `src` (de `.svg` a `.webp`), el `width`/`height` si cambian las medidas y el `alt`
   (que describa la foto real). Las cuatro rutas están en `index.html` y en ningún sitio más.
3. Quitar «Imágenes ilustrativas…» (`.nota-fotos` en «El salón») y la frase del pie que dice lo mismo.
4. Borrar los `.svg` que ya no se usen, pasar las pruebas y hacer commit y push.

Si en una foto sale alguien reconocible, hace falta su permiso por escrito (lo guarda el cliente).

## Cambiar otros datos

- **Horario**: tres sitios en `index.html` y uno en JS: la tabla `#tablaHorario`, el JSON-LD (`openingHoursSpecification`) y
  `HORARIO` en `js/sitio.js` (lo usa el cartel de «Abierto ahora»). La prueba `recorridos.mjs` comprueba la tabla y el cartel.
- **Teléfono, dirección y valoración**: en `index.html` (texto y JSON-LD). La nota de Google cambia con el tiempo: revisarla antes de enseñar la web.
- **Colores y letras**: variables al principio de `css/sitio.css`. Letras (Instrument Serif y Manrope) servidas desde `fuentes-web/`;
  si se cambian, poner el `<link>` de Google Fonts y lanzar `python Plantillas/Herramientas_comunes/fuentes_locales.py` desde la carpeta de trabajo.

## Lo legal (propuesta publicada en nuestro dominio)

`noindex, nofollow`; aviso de propuesta arriba y en el pie; enlaces a privacidad, cookies y aviso legal de impactwere.com;
letras propias (nada se carga de Google); mapa de Google solo si se pulsa «Ver el mapa»; política de seguridad (CSP) que solo
deja cargar lo de la propia web (y el marco del mapa de Google); protección contra marcos ajenos (`js/marco.js`). Por la CSP,
nada de `<script>` ni `style="…"` en línea. La rúbrica rellena está en `../Contrato_y_documentación/`.

## Comprobaciones

```
python pruebas/servidor.py . 8801
node pruebas/revisar.mjs . --todo
node pruebas/seguridad.mjs                       (con la web publicada: node pruebas/seguridad.mjs https://impactwere.com/attrezzos-web)
CHROME=<chrome.exe> node pruebas/barrido.mjs http://127.0.0.1:8801 --anchos 320,360,390,768,1366,1920
CHROME=<chrome.exe> node pruebas/recorridos.mjs http://127.0.0.1:8801
CHROME=<chrome.exe> node pruebas/foco.mjs http://127.0.0.1:8801
```

Salen de las pruebas de impactwere.com (`Recursos_ImpactWere/WEB_impactwere.github.io/pruebas/`). Las de navegador usan el
`puppeteer-core` de la instalación global de `hyperframes`. Nada sale a internet: el barrido corta todo lo que no es la propia web.

## Por confirmar con el negocio

Servicios y precios, fotos propias, nombre del equipo, redes sociales, WhatsApp, cómo reservan hoy, logotipo y colores, años
abiertos y especialidades. Antes de que sea su web oficial: dominio, textos legales propios (su aviso legal y privacidad) y
quitar el aviso de propuesta y el `noindex` solo con su autorización.
