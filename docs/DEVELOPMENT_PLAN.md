# IndieLoop — Plan de desarrollo

Objetivo: un MVP demostrable en **60 minutos** de desarrollo, en una laptop de 6 GB de RAM, probando en un Android físico con Expo Go.

Referencias: [PRODUCT.md](PRODUCT.md) (alcance) · [ARCHITECTURE.md](ARCHITECTURE.md) (diseño) · [DATABASE.md](DATABASE.md) (SQL).

## 0. Preparación previa (antes de que empiece el reloj)

| Tarea | Hecho cuando… |
|---|---|
| Liberar disco (objetivo ≥ 10 GB libres) y cerrar apps / pestañas | Administrador de tareas muestra RAM libre ≥ 2 GB |
| Instalar Expo Go en el teléfono; misma Wi-Fi que la laptop | Expo Go abre y está actualizado |
| Red Wi-Fi de confianza como **Privada** en Windows (o tener `--tunnel` listo) | — |
| Crear proyecto en Supabase Cloud | URL y clave anon guardadas (no en chat ni git) |
| Elegir **3–5 juegos HTML5** verticales, táctiles, con permiso de uso | Cada `game_url` abre y se juega en el navegador del teléfono |
| Preparar portadas verticales (~720×1280, < 300 KB) | Subidas a `media/covers/` |
| Grabar **video de gameplay** de cada juego (MP4 H.264 vertical, 15–30 s, < 10 MB) | Subidos a `media/videos/`; la URL reproduce en el navegador del teléfono |
| Crear usuarios desarrollador en Auth (ver DATABASE.md §6) | Aparecen en Authentication → Users |
| Repositorio GitHub vacío creado | URL disponible |

## 1. Bloques de desarrollo (60 min)

### Bloque 1 — Backend y proyecto (0–10 min)
1. SQL Editor: ejecutar DATABASE.md §4.1 → §4.5 en orden.
2. Activar Anonymous Sign-In; crear bucket `media` (si no se hizo antes).
3. Ejecutar el seed (DATABASE.md §6) con los datos reales.
4. `npx create-expo-app@latest` (plantilla TypeScript con Expo Router) y limpiar el contenido de ejemplo.
5. `npx expo install @supabase/supabase-js @react-native-async-storage/async-storage react-native-webview`.
6. Crear `.env`, confirmar que `.env` está en `.gitignore`, `git init` y primer commit.

**Hecho:** `npx expo start` abre la app vacía en el teléfono vía QR.

### Bloque 2 — Sesión y Feed (10–25 min)
1. `src/lib/supabase.ts` y `useSession` (sesión anónima persistida).
2. `useFeed` con paginación de 10.
3. `GameCard` + `FlatList` vertical paginada con las optimizaciones de ARCHITECTURE.md §4.1.

**Hecho:** el feed muestra los juegos del seed, se desliza de uno en uno y **no ejecuta nada** (solo imágenes). Aparece una fila nueva en `profiles` para el usuario anónimo.

### Bloque 3 — Game Player + respaldo (25–37 min)
1. Ruta `play/[id]` como `fullScreenModal`.
2. `GameWebView` con la configuración restringida (ARCHITECTURE.md §7.3).
3. Respaldo con video: `onError`, `onHttpError`, `onRenderProcessGone`, temporizador de 15 s y botón "¿No carga? Ver video" (ARCHITECTURE.md §8).

**Hecho:** un juego se juega en vivo; al cerrar se vuelve al feed. Con una `game_url` rota (prueba temporal) se reproduce el video.

### Bloque 4 — Likes y comentarios (37–50 min)
1. `useLike` con toggle optimista + `ActionBar`.
2. Ruta `comments/[id]` como modal; `useComments` (listar 50, publicar, borrar propio).

**Hecho:** like/unlike y comentar funcionan con la sesión anónima; los contadores del feed cambian; borrar solo aparece en comentarios propios.

### Bloque 5 — Developer Profile (50–55 min)
1. Ruta `developer/[id]` + `useDeveloper`.
2. Desde el nombre en `GameCard`; tocar un juego abre Game Player.

**Hecho:** se ve avatar, bio y juegos del desarrollador.

### Bloque 6 — Cierre (55–60 min)
1. Recorrer el checklist de demo (abajo).
2. Commit final y `git push` a GitHub (sin `.env`).

## 2. Orden de recorte si falta tiempo

Si el reloj aprieta, se recorta en este orden (de primero a último):
1. Borrar comentario propio.
2. Paginación más allá de la primera página (con 3–5 juegos basta una).
3. Developer Profile como pantalla separada (mostrar solo el nombre).

**Nunca se recorta:** feed sin autoejecución, Game Player, respaldo con video, likes y comentarios con RLS.

## 3. Checklist de demo

- [ ] RAM libre en la laptop; solo Metro, Claude Code, editor y un navegador.
- [ ] Teléfono cargado, brillo alto, sonido según el juego, misma Wi-Fi.
- [ ] `npx expo start` funcionando; `--tunnel` probado como alternativa.
- [ ] Cada juego abierto una vez antes de la demo (calienta la caché de la WebView).
- [ ] Cada juego tiene `fallback_video_url` y el botón "¿No carga? Ver video" funciona.
- [ ] Verificación de RLS de DATABASE.md §7 completada.
- [ ] Guion: feed → jugar → (respaldo si falla) → like → comentar → perfil del desarrollador.

## 4. Reglas de trabajo

- Instalar paquetes solo con `npx expo install`; ninguno fuera de la lista de ARCHITECTURE.md §3 sin acordarlo.
- Nada de Android Studio, emulador, Docker ni Supabase CLI.
- Cualquier cambio de esquema se refleja a la vez en DATABASE.md y `src/types/database.ts`.
- Commits pequeños al final de cada bloque.
