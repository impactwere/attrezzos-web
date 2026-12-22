# Attrezzo'S · diseño

Elegido en el selector de estilos el 19 de diciembre de 2026: **«Cálido artesanal»**, con este comentario: «un estilo
tranquilo minimalista propio de una peluquería».

## Idea

Una peluquería de barrio tranquila. El pelo manda: la portada es el nombre y una melena que
se peina y se corta. Pocos elementos, mucho aire y un solo color de acento. Nada de cejas sobre los títulos, cintas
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
- Probador: tijeretazo 1,25 s, tinte 1,05 s, crecer 0,9 s; todo al instante con «menos movimiento».
- Con «reducir movimiento» no se mueve nada y todo se ve en su estado final.

## Portada: la melena

El gesto de firma. Una melena castaña dibujada pelo a pelo en un canvas (`js/mechon.js`) cae desde arriba a la derecha del nombre: se
peina con el cursor o el dedo y se corta al pulsar; a los 4 segundos vuelve a crecer. Es un adorno (`aria-hidden`), se para sola
cuando nada se mueve o sale de la pantalla, y con «menos movimiento» se queda quieta. En equipos lentos baja sola a menos pelos.
Las puntas que se ven son finas: los pelos gruesos de detrás acaban antes (si no, parece una escoba).

## Probador de cortes: el espejo

Un espejo con arco y marco de nogal. **La tijera** es un deslizador vertical de verdad (ratón, dedo y teclado): el hilo cruza el espejo a
la altura real del corte y la regla de la izquierda pone cada largo donde cae. Al acortar, la tijera cruza y el pelo cortado cae;
al alargar, crece hacia abajo. **La carta de color** son doce mechones dibujados, no redondeles; el tinte baja como una ola y se
puede dar a todo el pelo, solo a las puntas o en mechas. El resultado se lee en una frase y se puede contar por teléfono o guardar como imagen.

Fotos, no 3D: el maniquí 3D quedaba pobre. Quince fotos de IA del mismo busto de cerámica (once de Dreamina en
`../Imágenes/dreamina/probador/` y cuatro de GPT en `../Imágenes/gpt/cortes-nuevos/`, encajadas con `../3D_probador/encaja.py`).
`../3D_probador/laminas.py` hace de cada una una lámina de 1800 × 1200 (foto a la izquierda, máscara del pelo a la derecha) y el color lo calcula
`js/probador.js` con WebGL (o píxel a píxel si no hay): sombra, medio y brillo de cada tono sobre la luz real del pelo.
Sin JavaScript se ve la foto del bob castaño.

## Contacto siempre a mano (memoria de webs)

- Escritorio: abajo a la derecha, Cómo llegar · Llamar · «¿Dudas? Pregúntame» (el asistente). Móvil: barra fija con Llamar ·
  Cómo llegar · Dudas.
- Llamar y Cómo llegar abren antes un diálogo (`dialog`) con el número o la dirección, abierto/cerrado, el horario de hoy, el
  botón de verdad y «Copiar». Sin JavaScript son enlaces normales.

## Rediseño del 19 de diciembre de 2026 (segunda vuelta)

- Más compacta: secciones a `clamp(48px, 6vw, 84px)`, texto a 17 px, botones de 46 px, títulos `clamp(1.85rem, 3vw, 2.5rem)`.
- Cabecera en tres partes simétricas: logo · menú en cápsula que marca la sección visible · «Abierto/Cerrado ahora» y teléfono.
- El salón: título y texto lado a lado y tres fotos iguales en fila. La cita: franja oscura con los tres pasos en fila.
- Probador (22 de diciembre): espejo con tijera a la izquierda y carta de color a la derecha; sustituye al estudio de tres columnas con tarjetas.
- Portada (22 de diciembre): la foto baja a «El salón» y su sitio lo ocupa la melena. Pedir cita ya no son tres tarjetas: es el teléfono en grande y tres frases.
  (Tuvo un visor 3D con three.js; se quitó del todo el 20 de diciembre: ver abajo. Si vuelve, solo modelos con licencia
  válida en la UE: TRELLIS de Microsoft, MIT; Hunyuan3D NO, su licencia excluye la UE. Está en el historial de git.)
- Horario y dirección en dos tarjetas iguales; opiniones en una franja de tres partes.
- Diálogos: cabecera con icono, el dato en grande, estado y horario de hoy en un panel, dos botones iguales. En móvil, hoja desde abajo.

## Tercera vuelta (19 de diciembre de 2026, tarde)

- Recorrido de arriba abajo: salón → probador → cómo pedir cita → «Cuándo estamos y dónde» (horario, botones y plano en un solo bloque) → opiniones (franja centrada) → dudas. El menú sigue ese orden.
- El maniquí 3D (TRELLIS) se probó y se quitó: quedaba feo al lado de las fotos. El 20 de diciembre se borraron también `js/probador3d.js`, `vendor/three` y `assets/probador/3d/` (el protocolo de seguridad pide no publicar librerías sin usar): el probador es solo de fotos.
- Once cortes (corto, bob, media melena, con flequillo, melena, capas largas, ondas, rizos, trenza, coleta alta, moño) en dos columnas en
  escritorio y en tira deslizable en móvil. Si alguien pregunta al asistente por un peinado («quiero una trenza cobriza»), el asistente elige
  ese corte y ese color, baja al probador y marca el botón con un pulso (`PEINADOS` y `COLORES` en `js/asistente.js`).
- Colores con descripción en palabras («marrón rojizo»…) para quien no distingue tonos; en móvil sale debajo de la elección.
- Animaciones: latido del punto del plano, zoom del plano al pasar, nota y estrellas de opiniones al llegar, toque al elegir corte o color, fundido del maniquí. Todo se apaga con «menos movimiento».
