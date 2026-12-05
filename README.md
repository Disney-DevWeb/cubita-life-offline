# Cubita Life Offline — prototipo v0.2

Primer prototipo jugable de un simulador de vida individual ambientado en Cuba.

## Qué incluye
- Mundo isométrico 2D dibujado con Canvas (sin librerías ni recursos remotos).
- Tres zonas explorables: Barrio Alegre, Centro del Pueblo y Malecón.
- Movimiento con cruceta táctil y teclado (flechas / WASD).
- Animación procedural de caminata en cuatro direcciones.
- Colisiones con edificios y vecinos para impedir atravesarlos.
- Dirección del personaje persistida en la partida.
- Lugares interactivos: casa, bodega, cafetería, parque y otros.
- Economía inicial en CUP, energía, inventario, trabajo y descanso.
- Guardado local en `localStorage`.
- PWA con manifest y Service Worker para caché offline.

## Ejecutar en local
Necesitas servir la carpeta desde un servidor HTTP (no abrir `index.html` como `file://`).
Por ejemplo, en Termux dentro de esta carpeta:

```sh
python -m http.server 8080
```

Abre `http://127.0.0.1:8080` en Chrome.

## Instalar y probar offline
1. Abre la web desde una dirección HTTPS o localhost.
2. Espera a que cargue completamente.
3. Usa «Añadir a pantalla de inicio» / «Instalar aplicación».
4. Abre la aplicación instalada al menos una vez con conexión.
5. Desactiva Internet y vuelve a abrirla.

El Service Worker guarda los archivos principales. Para probar cambios de desarrollo, borra los datos del sitio o actualiza la versión de caché en `sw.js`.

## Estructura
- `index.html`: estructura de la aplicación.
- `styles.css`: interfaz responsive y controles.
- `src/main.js`: bucle de interfaz, controles e interacciones.
- `src/world.js`: zonas y renderizado isométrico.
- `src/state.js`: estado y guardado local.
- `manifest.webmanifest`: configuración PWA.
- `sw.js`: precaché y funcionamiento offline.
- `icons/icon.svg`: icono inicial.

## Limitaciones conocidas de v0.2
- El arte es procedural y provisional; no son sprites finales.
- El movimiento sigue siendo por cuadrícula; las colisiones actuales cubren edificios y vecinos, no cada elemento decorativo del escenario.
- La animación del personaje es procedural dibujada en Canvas, no usa sprites externos.
- Los NPC son decorativos, todavía no tienen rutinas ni diálogos.
- El guardado usa localStorage en esta primera prueba; se migrará a IndexedDB al ampliar inventario, misiones y mundo.
- No hay backend, cuentas, anuncios ni pagos.
