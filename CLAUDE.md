# Propuesta de web de la Peluquería Attrezzo'S (con asistente automático local) · ImpactWere

<!-- Generado por _Montaje/claude_md.py de la carpeta de trabajo (repositorio impactwere/impactwere). No edites lo de arriba de
     «Notas propias»: cámbialo en ese script y vuelve a lanzarlo. Lo de «Notas propias» es tuyo y se conserva. -->

- **Repositorio:** https://github.com/impactwere/attrezzos-web (público) · rama `main`
- **Su sitio en la carpeta de trabajo:** `Proyectos/Attrezzos/WEB_attrezzos-web` (la marca `WEB_` dice qué es: web publicada)
- **Qué es:** Propuesta de web de la Peluquería Attrezzo'S: horario, probador de cortes, asistente automático y cómo llegar
- **Publicado en:** https://impactwere.com/attrezzos-web/

Responde siempre en español.

## 1. Antes de empezar CUALQUIER tarea (obligatorio, en este orden)

1. `git status` → si hay archivos cambiados que no son de esta tarea, **para y pregunta** de quién son antes de tocar nada.
2. `git fetch` y `git status -sb` → si la primera línea dice `behind` (o `detrás`), un compañero ha subido cambios: `git pull --ff-only`.
   Si el pull no se puede hacer limpio (conflicto, o la rama se ha separado), **para y explica las dos versiones**; no lo resuelvas a ciegas.
3. Si dice `ahead` (o `adelante`), hay commits de una sesión anterior sin subir: dilo y súbelos (punto 2 de abajo) antes de empezar lo nuevo.
4. Lee la memoria del equipo antes de cambiar el comportamiento: `../../../Programas/PROGRAMA_memoria-bots/REGLAS.md` («Lo esencial») y `../../../Programas/PROGRAMA_memoria-bots/sectores/Peluquería.md`. Son fallos ya vistos: se aplican desde el principio.
5. Es una web: lee `../../../context/README.md` (lista de publicación, legal, seguridad, diseño sin ruido) y `../../../Programas/PROGRAMA_memoria-bots/webs/REGLAS-WEB.md` antes de crear o cambiar nada. Si hay que rediseñarla o rehacerla de cero, primero el selector de estilos (`python ../../../context/06_Diseño_y_contenido/selector-estilos/estilos.py --negocio "…" --sector …`) y que la persona elija.
6. **Skills que apoyan la tarea:** abre `../../../Recursos_Claude/SKILLS-POR-TAREA.md` (apartado 1 y el 0) y carga con `Skill` las que encajen, solo esas. Para este repositorio, como mínimo: `diseno-web` (o el selector de estilos) para diseñar · `revision-web` (o `web-quality-audit` + `better-interface`), `accessibility` y `break-ui` para revisar · `copywriting` para textos · `seo` y `../../../context/09_SEO/SEO.md` si es una web real · `owasp-cheatsheets` (filas «Web estática» y «Formularios»). Siempre: `superpowers:brainstorming` antes de algo nuevo · `superpowers:systematic-debugging` si algo falla · `/code-review` o `ponytail-review` antes de subir · `superpowers:verification-before-completion` antes de decir «hecho».

## 2. Al terminar cada cambio que funcione (obligatorio)

1. Pruebas: node pruebas/revisar.mjs . && node pruebas/seguridad.mjs && node pruebas/seo.mjs && (con `python pruebas/servidor.py . 8801`) node pruebas/barrido.mjs, recorridos.mjs, foco.mjs y velocidad.mjs con CHROME=<chrome.exe>. **Si fallan, no se sube**: arregla o deshaz, y dilo.
   Y como es una web, también `node ../../../context/04_Pruebas_y_simulaciones/revisar-todo.mjs .` (todo de una vez) o, por separado, `node ../../../context/04_Pruebas_y_simulaciones/verificar-web.mjs .` sin ningún MAL (la lista de publicación entera), `node ../../../context/04_Pruebas_y_simulaciones/csp-humo.mjs . --aviso` (la CSP no rompe nada y el aviso de demo se ve al cargar), si lleva asistente `node ../../../context/04_Pruebas_y_simulaciones/sonda-asistente.mjs .`, `node ../../../context/04_Pruebas_y_simulaciones/accesibilidad.mjs .` sin fallos graves y, si cambia el aspecto, `node ../../../context/06_Diseño_y_contenido/ruido-visual.mjs index.html`.
2. `git add` solo de los archivos que has tocado (nunca `git add .` a ciegas), `git commit -m "qué cambia y por qué"` y **`git push`**.
3. `git status -sb` otra vez: no debe quedar `ahead` ni archivos sin guardar. Si el push se rechaza porque alguien subió antes: `git pull --rebase`, pruebas otra vez y `git push`.
4. Di qué has cambiado, qué has comprobado y qué no.

Nunca: `git push --force`, reescribir la historia de la rama principal, saltarse comprobaciones (`--no-verify`), ni subir `.env`, claves, `datos/` o copias.
Cambios grandes o arriesgados: rama (`git switch -c <nombre>`), `git push -u origin <nombre>` y *pull request* (`gh pr create`).

## 3. Reglas de este repositorio

- GitHub Pages: un push a `main` publica en https://impactwere.com/attrezzos-web/ .
- Es una **propuesta**: `noindex`, aviso arriba, enlaces a impactwere.com/legal.html, letras en `fuentes-web/` (nada de Google Fonts) y nada de Google incrustado: el mapa es un plano propio (OpenStreetMap) que enlaza a Google Maps. Lo comprueba `pruebas/seguridad.mjs`.
- Datos de su ficha de Google (dirección, teléfono, horario, 4,6 con 88 reseñas) y del equipo solo lo que dé ImpactWere (de momento, Nuria y Raquel, al frente del salón). Servicios, precios, más empleadas y redes: cuando los pasen, nunca inventados.
- Las fotos de `assets/foto/` y `assets/probador/` son imágenes de IA (Dreamina); los colores del probador salen de `Proyectos/Attrezzos/3D_probador/colores.py`. Cuando lleguen fotos del salón (con permiso escrito), cambiarlas y actualizar créditos en `privacidad.html` y el pie.
- El asistente (`js/asistente.js`) es de reglas, sin IA ni red: responde solo con lo que dice la web, pedir una persona da el teléfono y **no guarda nada** (las pruebas exigen cero cookies, localStorage y sessionStorage). Llamar y Cómo llegar abren antes un diálogo (`data-dialogo`); sin JavaScript son enlaces normales.
- CSP estricta: nada de `<script>` ni `style="…"` en línea; el JavaScript va en `js/` y el estilo en `css/`. Si cambia el horario: tabla, JSON-LD y `HORARIO` de `js/sitio.js`.
- Datos reales de clientes: no se copian, no se pegan en herramientas externas y no se usan en pruebas ni simulaciones.
- Las claves viven en `.env` (local) y en el servicio donde se despliega; aquí solo sus nombres. Si ves una clave en algo que se va a subir, para y avisa.

## 4. Comandos

- `python pruebas/servidor.py . 8801` · `node pruebas/revisar.mjs .` · `node pruebas/seguridad.mjs` · `CHROME=<chrome.exe> node pruebas/recorridos.mjs http://127.0.0.1:8801`

## 5. El resto de ImpactWere

Las reglas del equipo, el mapa de carpetas y todos los repositorios están en el `CLAUDE.md` de la raíz de la carpeta de trabajo (`../../../CLAUDE.md`).
Para ver de un vistazo si algún repositorio tiene cambios sin subir o sin traer: `../../../COMPROBAR.cmd`.
Si este repositorio está clonado suelto (sin la carpeta de trabajo): `gh repo clone impactwere/impactwere` y sigue su `README.md`.

## Notas propias

(Apunta aquí lo que aprendas de este repositorio que no esté en el código: decisiones, cuentas, trampas.)
