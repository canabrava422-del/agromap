# Agromap

App web instalable (PWA) para medir área, perímetro y distancias de lotes con GPS o sobre el mapa.
Funciona sin internet y guarda todo en el propio dispositivo (no usa servidor ni base de datos).

## Desplegar en Cloudflare Pages (conectado a GitHub)

1. Crea un repositorio en GitHub (por ejemplo `agromap`) y sube **el contenido de esta carpeta** a la raíz del repo.
2. Cloudflare → Workers & Pages → Create → Pages → Connect to Git → elige el repo.
3. Configuración de compilación:
   - Framework preset: None
   - Build command: *(vacío)*
   - Build output directory: `/`
4. Deploy. Cada `git push` a la rama principal publica la nueva versión automáticamente.

## Instalar en el celular

- Android (Chrome): menú ⋮ → «Instalar app».
- iPhone (Safari): Compartir → «Añadir a pantalla de inicio».

## Actualizar la app

Si cambias `index.html`, `sw.js` o los archivos de `vendor/`, sube también el número de `VERSION`
en `sw.js` para que los celulares descarguen la versión nueva.

## Archivos

- `index.html` — toda la app (interfaz, cálculo, guardado, exportación)
- `sw.js` — funcionamiento sin conexión y caché de mapas
- `manifest.json`, `icons/` — instalación como app
- `vendor/` — Leaflet 1.9.4 (local, para no depender de internet)
- `_headers` — cabeceras de caché para Cloudflare Pages

## Notas para publicar en Google Play

- Se puede empaquetar esta misma PWA como app Android con PWABuilder o Bubblewrap (TWA).
- Los mapas usan Esri World Imagery y OpenStreetMap. Para una app comercial conviene contratar
  un proveedor de teselas con licencia (MapTiler, Mapbox, etc.): solo hay que cambiar las dos URL
  `ESRI` / `OSM` al inicio del script y los hosts en `TILE_HOSTS` de `sw.js`.


Publicación: cada push a main se despliega solo en Cloudflare (Worker divine-breeze-6be1).
