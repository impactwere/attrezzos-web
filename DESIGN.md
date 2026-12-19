# Attrezzo'S · diseño

Elegido en el selector de estilos el 19 de diciembre de 2026: **«Cálido artesanal»**, con este comentario: «un estilo
tranquilo minimalista propio de una peluquería».

## Idea

Una peluquería de barrio tranquila. La foto manda: la portada es un rincón del salón con luz de mañana y la pared clara a
la izquierda para el nombre. Pocos elementos, mucho aire y un solo color de acento. Nada de cejas sobre los títulos, cintas
en movimiento, sellos giratorios ni tarjetas decorativas.

## Colores (variables en `css/sitio.css`)

| Variable | Valor | Uso |
|---|---|---|
| `--fondo` | `#f7f1e8` | fondo crema |
| `--papel` | `#fffaf3` | probador, píldoras, texto sobre oscuro |
| `--suave` | `#ecdfcc` | banda de opiniones, monogramas |
| `--linea` | `#e0cfb6` | separadores |
| `--tinta` | `#3a2a1e` | texto, aviso de propuesta, pie |
| `--tinta-2` | `#6a5444` | texto secundario (contraste AA sobre crema) |
| `--acento` | `#c8702e` | solo detalles: estrellas, separadores, filete |
| `--acento-hondo` | `#9a4d17` | botones principales y enlaces (blanco encima: AA) |

El terracota claro `#c8702e` **no** se usa para texto: no llega al contraste AA.

## Letras

- Títulos: **Fraunces 600** (serif humanista, cálida). Si no carga: Iowan Old Style, Palatino, Georgia.
- Texto: **Source Sans 3** 400 a 600. Si no carga: Segoe UI, Gill Sans.
- Las dos en `fuentes-web/` (OFL), nada de Google Fonts.

## Forma

Radio de 14 px en fotos, mapa y probador; botones y chips en píldora. Secciones con 72 a 128 px de aire vertical. Columnas
5/6 en escritorio; una columna por debajo de 860 px.

## Movimiento (rediseño del 19-12-2026)

- Portada partida: el nombre grande a la izquierda y una foto alta con arco arriba a la derecha (en el móvil, la foto
  arriba). Entra **una vez** al cargar: el texto sube 14 px en escalera (80 ms) y la foto pasa de 97 % a 100 %. Sin vídeo.
- Al pasar el ratón: las fotos se acercan un 3 %, los chips suben 1 px y los botones flotantes 2 px.
- Probador: la foto se atenúa un instante mientras llega la siguiente.
- Con «reducir movimiento» no se mueve nada y todo se ve en su estado final.

## Probador de cortes

Fotos, no 3D: el maniquí 3D quedaba pobre. Once fotos de IA (Dreamina, Seedream 5.0 Flash) del mismo busto de cerámica
sobre peana de nogal, una por corte (corto, bob, con flequillo, melena, ondas, rizos, moño); originales en
`../Imágenes/dreamina/probador/`. `../3D_probador/colores.py` recorta, quita el sello y la marca de agua y hace cinco colores
(castaño, negro, cobrizo, rubio miel, ceniza) recoloreando solo el pelo: 35 WebP de 840 × 1120 en `assets/probador/`.
`js/sitio.js` cambia la foto al pulsar y solo pide la que se elige.

## Contacto siempre a mano (memoria de webs)

- Escritorio: abajo a la derecha, Cómo llegar · Llamar · «¿Dudas? Pregúntame» (el asistente). Móvil: barra fija con Llamar ·
  Cómo llegar · Dudas.
- Llamar y Cómo llegar abren antes un diálogo (`dialog`) con el número o la dirección, abierto/cerrado, el horario de hoy, el
  botón de verdad y «Copiar». Sin JavaScript son enlaces normales.

## Rediseño del 19 de diciembre de 2026 (segunda vuelta)

- Más compacta: secciones a `clamp(48px, 6vw, 84px)`, texto a 17 px, botones de 46 px, títulos `clamp(1.85rem, 3vw, 2.5rem)`.
- Cabecera en tres partes simétricas: logo · menú en cápsula que marca la sección visible · «Abierto/Cerrado ahora» y teléfono.
- El salón: título y texto lado a lado y tres fotos iguales en fila. La cita: franja oscura con los tres pasos en fila.
- Probador como estudio simétrico: cortes (con miniatura) a la izquierda, maniquí en el centro y color a la derecha.
  El visor 3D (`js/probador3d.js`, three.js en `vendor/three`) solo se activa para los cortes que estén en
  `assets/probador/3d/modelos.json`; si está vacío ni se descarga three.js y se ven las fotos.
  Los modelos tienen tres materiales por nombre: `pelo`, `ceramica`, `madera` (los separa `3D_probador/modelo_web.py`).
  Solo modelos con licencia válida en la UE (TRELLIS de Microsoft, MIT). Hunyuan3D NO: su licencia excluye la UE.
- Horario y dirección en dos tarjetas iguales; opiniones en una franja de tres partes.
- Diálogos: cabecera con icono, el dato en grande, estado y horario de hoy en un panel, dos botones iguales. En móvil, hoja desde abajo.

## Tercera vuelta (19 de diciembre de 2026, tarde)

- Recorrido de arriba abajo: salón → probador → cómo pedir cita → «Cuándo estamos y dónde» (horario, botones y plano en un solo bloque) → opiniones (franja centrada) → dudas. El menú sigue ese orden.
- El maniquí 3D (TRELLIS) se probó y se quitó: quedaba feo al lado de las fotos. `modelos.json` está vacío y el probador es solo de fotos.
- Once cortes (corto, bob, media melena, con flequillo, melena, capas largas, ondas, rizos, trenza, coleta alta, moño) en dos columnas en
  escritorio y en tira deslizable en móvil. Si alguien pregunta al asistente por un peinado («quiero una trenza cobriza»), el asistente elige
  ese corte y ese color, baja al probador y marca el botón con un pulso (`PEINADOS` y `COLORES` en `js/asistente.js`).
- Colores con descripción en palabras («marrón rojizo»…) para quien no distingue tonos; en móvil sale debajo de la elección.
- Animaciones: latido del punto del plano, zoom del plano al pasar, nota y estrellas de opiniones al llegar, toque al elegir corte o color, fundido del maniquí. Todo se apaga con «menos movimiento».
