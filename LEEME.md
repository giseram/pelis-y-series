# Pelis y series

App web para anotar las pelis y series que ven, marcar qué vieron y qué falta, y ponerles puntaje del 1 al 10 cada uno.
Se publica gratis en GitHub Pages y se instala en el celu como una app. Los datos quedan en una planilla de Google Sheets.

## Archivos

- `index.html`, `styles.css`, `app.js`: la app.
- `config.js`: acá va la URL del Apps Script y los nombres. No pongas nada secreto, queda público.
- `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`: para que se instale en el celu y abra sin conexión.
- `apps-script/Code.gs`: el puente con la planilla. Este no se sube a GitHub, se pega en Google.
- `planilla-plantilla.csv`: las columnas de la planilla, por si querés armarla a mano.

## 1. La planilla y el puente (10 minutos)

1. En Google Drive creá una planilla nueva, por ejemplo «Pelis y series».
2. Con la planilla abierta, en el menú de arriba (Archivo, Editar, Ver…) tocá **Extensiones** y después **Apps Script**. Se abre una pestaña nueva con un editor de código.
   - El editor trae un archivo `Código.gs` con unas líneas de ejemplo (`function myFunction() {}`). Borralas todas.
   - Abrí el archivo `apps-script/Code.gs` de esta carpeta, copiá todo su contenido y pegalo en el editor.
   - Arriba a la izquierda podés cambiarle el nombre al proyecto, por ejemplo «Puente pelis y series».
3. Arriba de todo, en `CONFIG`, cambiá el `PIN` por uno que elijan, y los nombres. Las claves las podés poner después.
4. Guardá. Elegí la función `prepararHoja` y tocá Ejecutar. Google te pide permiso para que el script use tu planilla: aceptalo. Se crea la hoja «Titulos» con las columnas.
5. Implementar > Nueva implementación > tipo «Aplicación web». Ejecutar como: Yo. Quién tiene acceso: Cualquier usuario. Implementar.
6. Copiá la URL que termina en `/exec`.

El acceso «Cualquier usuario» hace falta para que la app pueda escribir. Sin el PIN, el script no muestra ni guarda nada.
Cada vez que cambies el código del script: Implementar > Administrar implementaciones > editar (lápiz) > Versión nueva.

Columnas: `estado` es «por ver» o «visto» (si alguna fila dice otra cosa, la app la toma como «por ver»). `puntaje_a` es de Gise y `puntaje_b` es de Leo. También pueden cargar filas a mano en la planilla: la app les pone el id sola. En `estado` acepta «sí» o «x» como visto.

## 2. Claves para buscar (opcional, gratis)

- TMDB (buscar con póster, géneros y recomendaciones por categoría): creá una cuenta en themoviedb.org, entrá a Configuración > API, pedí una clave para uso personal y copiá la «API Key» (la corta, no el token largo). Pegala en `TMDB_KEY`.
- OMDb (puntaje de IMDb): en omdbapi.com > API Key elegí el plan gratis (1.000 consultas por día). Te llega la clave por mail y hay que activarla con el link del mail. Pegala en `OMDB_KEY`.

IMDb no tiene una API pública gratis, por eso el puntaje de IMDb sale de OMDb. Sin OMDb, la app muestra el de TMDB.
Después de poner las claves, guardá e implementá una versión nueva (paso de arriba).

## 3. Publicarla en GitHub Pages

1. En GitHub creá un repositorio, por ejemplo `pelis-y-series`. Puede ser público; no tiene nada secreto.
2. Subí todos los archivos menos la carpeta `apps-script` (Add file > Upload files).
3. Editá `config.js` en GitHub y pegá la URL del paso 1 en `SCRIPT_URL`.
4. Settings > Pages > Source: «Deploy from a branch», rama `main`, carpeta `/ (root)`. Guardar.
5. Al minuto queda en `https://TU-USUARIO.github.io/pelis-y-series/`.

## 4. En los celus

1. Abran el link. Cada vez que abren la app pide el PIN (no queda guardado en el celular). En Ajustes está «Salir» para pedirlo de nuevo.
2. Instalarla: en iPhone, Safari > Compartir > «Agregar a inicio». En Android, Chrome > menú > «Instalar app».

## Qué hace

- Inicio con tres botones: Descubrir, Nuestra lista y Agregar. Cada sección tiene una flecha para volver al inicio (también anda el botón atrás del celular).
- Lista con pestañas Por ver y Vistas, búsqueda, filtro por tipo y género, y orden por fecha, puntaje nuestro, IMDb, año o título.
- Ficha de cada título: estado, puntaje de cada uno del 1 al 10, promedio, dónde la vimos (lista de opciones que se edita en `config.js`) y notas. Al puntuar algo que estaba «por ver», pasa a vista.
- Al cargar algo como «Ya la vimos», se abre la ficha para que le pongan su puntaje. En Vistas, lo que no tiene puntaje de los dos dice de quién falta.
- Agregar buscando en TMDB, o a mano sin claves.
- Descubrir es la pantalla de inicio. Arriba, «Para ustedes» recomienda títulos parecidos a los que puntuaron con 7,5 o más (necesita la clave de TMDB). Abajo eligen género y época: los géneros van en el orden que eligieron (Ciencia ficción con corazón, Fantasía, Terror, Suspenso, Comedia, Crimen, Documental, Aventura, Misterio y después el resto), y se ven las mejor puntuadas de ese género y las que más les gustaron, con un botón para sumarlas a la lista.
- «Elegí qué vemos hoy»: elige al azar entre lo pendiente, respetando los filtros.
- Números arriba: cuántas vieron y cuántas tienen por ver.
- Si se corta internet, guarda los cambios en el celu y los sube cuando vuelve la conexión.
- Sin URL del script, arranca en modo ejemplo para probarla.
