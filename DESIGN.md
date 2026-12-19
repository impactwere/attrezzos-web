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

## Movimiento

- Portada: vídeo en bucle de 12 s (acercamiento lento de ida y vuelta y la luz que respira) hecho con ffmpeg sobre la
  foto. Solo en pantallas de más de 760 px, sin «reducir movimiento» ni ahorro de datos; si no, la foto fija.
- Probador 3D: gira solo, despacio, hasta que la persona lo toca; con «reducir movimiento» se queda quieto.
- Nada más se mueve.

## Probador de peinados

Maniquí sin cara real y siete peinados (corto, bob, con flequillo, melena, ondas, rizos, moño) modelados en Blender como
superficies paramétricas (scripts de origen en `Proyectos/Attrezzos/3D_probador/`, fuera de este repositorio: `blender -b -P exporta.py`), exportados a GLB en
`assets/probador/`. Se dibujan con three.js 0.171 (`vendor/three/`, MIT), con una textura de mechones dibujada en el momento
y cinco colores. El código está en `js/probador.js` y solo se carga cuando la sección se acerca a la pantalla.
