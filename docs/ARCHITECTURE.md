# IndieLoop — Arquitectura

## 1. Principios

| # | Principio | Consecuencia |
|---|---|---|
| 1 | **El feed nunca ejecuta juegos** | El feed solo renderiza imágenes (`expo-image`). Ni WebViews ni videos en el feed. |
| 2 | **Una sola WebView viva** | La WebView existe solo dentro de Game Player y se desmonta al salir, liberando su memoria. |
| 3 | **Compatible con Expo Go** | Solo paquetes incluidos en Expo Go o JS puro. Sin `expo prebuild`, sin módulos nativos propios. |
| 4 | **Mínimas dependencias** | Sin Redux / Zustand / React Query. Hooks propios sobre `supabase-js`. |
| 5 | **Backend sin servidor propio** | Supabase Cloud: Postgres + RLS + Auth anónima + Storage. Toda la lógica sensible vive en la base de datos (RLS, privilegios y triggers). |

## 2. Vista general

```
┌───────────────────── Teléfono Android (Expo Go) ─────────────────────┐
│                                                                      │
│  Expo Router                                                         │
│   ├─ Feed ───────────── expo-image (portadas)                        │
│   ├─ Game Player ────── react-native-webview                         │
│   │                      modo "game"  → game_url                     │
│   │                      modo "video" → fallback_video_url           │
│   ├─ Comments (modal)                                                │
│   └─ Developer Profile                                               │
│                                                                      │
│  hooks (useSession, useFeed, useLike, useComments, useDeveloper)     │
│   └─ src/lib/supabase.ts  (cliente único, sesión en AsyncStorage)    │
└──────────────┬──────────────────────────────────────┬────────────────┘
               │ HTTPS (PostgREST / Auth)             │ HTTPS
               ▼                                      ▼
┌──────── Supabase Cloud ───────────┐     ┌──── Hosting externo ─────┐
│ Auth: Anonymous Sign-In           │     │ Builds HTML5 de juegos   │
│ Postgres: profiles, games,        │     │ (GitHub Pages, Netlify,  │
│           likes, comments + RLS   │     │  itch.io…)  → game_url   │
│ Storage (bucket público `media`): │     └──────────────────────────┘
│   covers/, avatars/, videos/      │
└───────────────────────────────────┘
```

## 3. Dependencias

Instaladas siempre con `npx expo install <paquete>` para obtener la versión compatible con el SDK de Expo Go.

| Paquete | Uso | ¿En plantilla? |
|---|---|---|
| `expo-router` | Navegación por archivos | Sí |
| `expo-image` | Portadas y avatares con caché en disco | Sí |
| `react-native-webview` | Juegos HTML5 y video de respaldo | No → añadir |
| `@supabase/supabase-js` | Cliente de Supabase (JS puro) | No → añadir |
| `@react-native-async-storage/async-storage` | Persistir la sesión anónima | No → añadir |

**No se añade** ninguna otra dependencia en el MVP. En particular **no** se usa `expo-video` ni `expo-av`: el video de respaldo se reproduce en una WebView propia (ver §8). Si la guía oficial de Supabase para Expo vigente al instalar indica un polyfill adicional, se sigue esa guía.

> Expo Go solo soporta el SDK más reciente. El proyecto se crea con `create-expo-app@latest` y se verifica que la versión de Expo Go del teléfono coincida.

## 4. Pantallas y rutas (Expo Router)

```
app/
  _layout.tsx           Stack raíz. Inicializa la sesión anónima antes de mostrar la app.
  index.tsx             FEED
  play/[id].tsx         GAME PLAYER        (presentation: 'fullScreenModal')
  comments/[id].tsx     COMMENTS           (presentation: 'modal')   — id = game id
  developer/[id].tsx    DEVELOPER PROFILE                            — id = profile id
```

### 4.1 Feed — `app/index.tsx`

- `FlatList` vertical, **una tarjeta = alto de pantalla**, `pagingEnabled`, `snapToAlignment="start"`, `decelerationRate="fast"`.
- Optimización: `getItemLayout` (alto fijo), `windowSize={3}`, `initialNumToRender={1}`, `maxToRenderPerBatch={2}`, `removeClippedSubviews`, `GameCard` envuelto en `React.memo`.
- Paginación de **10 juegos** con `.range()`; `onEndReached` carga la siguiente página.
- **GameCard**: portada (`expo-image`, `contentFit="cover"`, `cachePolicy="disk"`), título, descripción corta, nombre del desarrollador (toca → Developer Profile), barra de acciones ❤️ likes · 💬 comentarios, botón **▶ Jugar** (→ Game Player).
- Sin WebView, sin video, sin audio. Nada se ejecuta automáticamente.

### 4.2 Game Player — `app/play/[id].tsx`

- Recibe el `id`, lee el juego (de los datos del feed ya cargados o con una consulta puntual).
- Tiene dos modos excluyentes: **`game`** (por defecto) y **`video`**. Cada modo monta **su propia** WebView (distinta `key`), nunca las dos a la vez.
- Controles **nativos** superpuestos (fuera de la WebView): ✕ cerrar y **"¿No carga? Ver video"** (visible desde el primer instante si existe `fallback_video_url`). Al ser nativos, funcionan aunque el juego se congele.
- Al cerrar, la pantalla se desmonta → la WebView se destruye → se libera la RAM.
- Detalle en §7 (juegos) y §8 (respaldo).

### 4.3 Comments — `app/comments/[id].tsx`

- Modal con los **50 comentarios más recientes** del juego (`FlatList`), autor (avatar + nombre) y fecha relativa.
- `TextInput` (máx. 500 caracteres) + botón Enviar. El comentario propio muestra la opción "Borrar".
- Si el servidor rechaza por límite de frecuencia (DATABASE.md §4.4), se muestra "Espera un momento antes de volver a comentar".
- Sin edición, sin respuestas, sin tiempo real (se recarga al abrir y tras publicar).

### 4.4 Developer Profile — `app/developer/[id].tsx`

- Cabecera: avatar, `display_name`, `@username`, bio, distintivo "Desarrollador" si `is_developer`.
- Lista/grilla de portadas de sus juegos; tocar una abre Game Player.
- Solo lectura (en el MVP ningún perfil se edita desde la app).

## 5. Estructura de carpetas

```
IndieLoop/
  app/                         Rutas (ver §4)
  src/
    lib/
      supabase.ts              Cliente único (URL + anon key desde EXPO_PUBLIC_*)
      allowedHosts.ts          Lista de hosts permitidos por juego (§7.2)
    hooks/
      useSession.ts            Recupera la sesión o llama a signInAnonymously()
      useFeed.ts               Páginas de juegos + set de juegos con like propio
      useLike.ts               Toggle optimista de like
      useComments.ts           Listar / publicar / borrar comentarios
      useDeveloper.ts          Perfil + juegos de un desarrollador
    components/
      GameCard.tsx             Tarjeta del feed (solo imagen y texto)
      ActionBar.tsx            Botones like / comentarios
      GameWebView.tsx          WebView del juego + detección de fallos (§7, §8)
      VideoWebView.tsx         WebView solo para el video de respaldo (§8)
    types/
      database.ts              Tipos TS de las 4 tablas (escritos a mano, sin CLI)
    constants/
      theme.ts                 Colores y espaciados
  docs/
  .env                         No versionado
```

## 6. Flujo de datos

### 6.1 Sesión

1. `_layout.tsx` llama a `useSession`.
2. Si hay sesión persistida en AsyncStorage → se reutiliza.
3. Si no → `supabase.auth.signInAnonymously()`. Un trigger en Postgres crea la fila en `profiles`.
4. El usuario anónimo tiene rol `authenticated` (con `is_anonymous = true` en el JWT), por lo que las políticas RLS le permiten dar likes y comentar.
5. Si `signInAnonymously()` falla (p. ej. límite de frecuencia), la app sigue funcionando en **solo lectura**: el feed y los juegos funcionan; like y comentar muestran un aviso.

Configuración del cliente: `storage: AsyncStorage`, `persistSession: true`, `autoRefreshToken: true`, `detectSessionInUrl: false`.
Limitaciones y medidas anti-abuso de la sesión anónima: ver DATABASE.md §8.

### 6.2 Consultas principales

| Uso | Consulta (supabase-js) |
|---|---|
| Feed | `from('games').select('id,title,description,cover_url,game_url,fallback_video_url,likes_count,comments_count,developer:profiles(id,username,display_name,avatar_url,is_developer)').order('created_at',{ascending:false}).range(from, from+9)` |
| Mis likes de la página | `from('likes').select('game_id').eq('user_id', me).in('game_id', ids)` |
| Like / quitar like | `insert({ user_id: me, game_id })` / `delete().eq('user_id', me).eq('game_id', id)` |
| Comentarios | `from('comments').select('id,body,created_at,user_id,author:profiles(username,display_name,avatar_url)').eq('game_id', id).order('created_at',{ascending:false}).limit(50)` |
| Publicar comentario | `insert({ game_id, user_id: me, body })` |
| Perfil de desarrollador | `from('profiles').select('*').eq('id', id).single()` + `from('games').select('id,title,cover_url,likes_count').eq('developer_id', id)` |

Los `insert` solo envían las columnas para las que existe privilegio (DATABASE.md §4.5).

### 6.3 Likes optimistas

`useLike` actualiza la UI al instante (corazón + contador ±1) y envía la petición. Si falla, revierte. Un error de clave duplicada (`23505`) se trata como "ya tenía like". Los contadores reales los mantiene un trigger en la base de datos, así el feed no necesita `COUNT(*)`.

### 6.4 Lo que NO se usa

Supabase Realtime, Edge Functions, cachés globales y estado global. Menos conexiones abiertas y menos RAM.

## 7. Estrategia de juegos HTML5

### 7.1 Alojamiento

- Cada juego es un build **HTML5 público** alojado fuera de la app (GitHub Pages, Netlify, itch.io u otro hosting estático con HTTPS).
- `games.game_url` guarda la URL **del `index.html` del build**, no de una página contenedora. Ejemplo: en itch.io el juego corre dentro de un iframe servido desde otro dominio, así que se usa la URL directa del build o se aloja el build en GitHub Pages / Netlify.
- **Supabase Storage no aloja juegos**: no se garantiza que sirva HTML como `text/html`. Storage se usa solo para portadas, avatares y videos (bucket público `media`).
- Requisitos del juego: vertical, táctil, sin login, sin redirecciones a otros dominios, carga inicial ligera (objetivo < 20 MB), uso propio o con permiso.

### 7.2 Política de dominios

Para cada juego, la app calcula una lista cerrada de hosts permitidos:

```
allowedHosts = { host(game_url), host(fallback_video_url) }   // solo esquema https
```

Reglas en `onShouldStartLoadWithRequest`:

| Navegación solicitada | Resultado |
|---|---|
| `https://` y host **exactamente** en `allowedHosts` | Permitida |
| `about:blank` | Permitida solo en modo `video` (documento HTML inline del reproductor, §8.3) |
| Cualquier otro host `https://` | **Bloqueada** |
| `http://`, `intent://`, `market://`, `file://`, `javascript:` y otros esquemas | **Bloqueada** |

Detalles de implementación:
- `originWhitelist={['*']}` y **todo** el filtrado se hace en `onShouldStartLoadWithRequest`, devolviendo `false` sin abrir nada. Motivo: en `react-native-webview`, una URL que no cumple `originWhitelist` se entrega al sistema operativo (`Linking.openURL`), lo que podría abrir el navegador u otras apps. Con `['*']` + filtro propio, lo no permitido simplemente no se carga.
- `setSupportMultipleWindows={false}`: `window.open` y `target="_blank"` se convierten en navegaciones dentro de la misma WebView y pasan por el mismo filtro.
- `mixedContentMode="never"`: ningún recurso `http://` dentro de una página `https://`.

**Limitación (documentada explícitamente):** `onShouldStartLoadWithRequest` intercepta **navegaciones** de documentos (página principal y, según el caso, iframes). **No** intercepta las peticiones de subrecursos que hace el propio juego (scripts, imágenes, `fetch`/XHR, WebSockets, fuentes). Por tanto, la regla "solo dominio del juego y del video" se garantiza para la navegación, pero **no** para los recursos que el juego cargue desde CDNs u otros dominios. Mitigación en el MVP: usar únicamente juegos revisados de antemano (DEVELOPMENT_PLAN.md §0), preferir builds autocontenidos servidos desde un solo host y no exponer ningún puente nativo a la página.

### 7.3 Configuración de `GameWebView`

| Prop | Valor | Motivo |
|---|---|---|
| `source` | `{ uri: game_url }` | — |
| `originWhitelist` | `['*']` | Evita que URLs no permitidas se abran fuera de la app (§7.2) |
| `onShouldStartLoadWithRequest` | Filtro de §7.2 | Solo hosts del juego y del video |
| `setSupportMultipleWindows` | `false` | Sin pop-ups / ventanas nuevas |
| `mixedContentMode` | `'never'` | Solo HTTPS |
| `javaScriptEnabled` / `domStorageEnabled` | `true` | Necesarios para juegos HTML5 |
| `mediaPlaybackRequiresUserAction` | `false` | Audio del juego |
| `androidLayerType` | `'hardware'` | Rendimiento de canvas/WebGL |
| `cacheEnabled` | `true` | Recargas más rápidas |
| `allowFileAccess` | `false` | Sin acceso a archivos locales |
| `injectedJavaScript` / `onMessage` | **No se usan** | Sin puente JS ↔ nativo en el MVP |
| `onLoad`, `onError`, `onHttpError`, `onRenderProcessGone` | Ver §8.2 | Detección de fallos |

### 7.4 Ciclo de vida

```
Feed (imagen) ──▶ "▶ Jugar" ──▶ Game Player (modo game) ──▶ monta GameWebView ──▶ carga game_url
                                        │
                                        ├─ fallo detectado o botón manual ──▶ desmonta GameWebView
                                        │                                     monta VideoWebView
                                        └─ ✕ cerrar ──▶ desmonta todo (RAM liberada)
```

## 8. Respaldo con video

Objetivo: si un juego no puede ejecutarse durante la demo, mostrar su **video de gameplay** sin salir de Game Player y **sin depender en nada del juego HTML5**.

### 8.1 Datos

- Columna opcional `games.fallback_video_url` (MP4 en el bucket `media/videos/` de Supabase Storage).
- Formato: MP4 H.264, 720×1280 (vertical), 15–30 s, < 10 MB.
- El host del video (`<project-ref>.supabase.co`) se incluye en `allowedHosts` (§7.2).

### 8.2 Qué se detecta automáticamente y qué no

| Situación | Mecanismo | ¿Automático? | Alcance real |
|---|---|---|---|
| Error de red (sin conexión, DNS, TLS) al cargar la página del juego | `onError` | **Sí** | Solo el documento principal. Fallos de recursos internos del juego **no** disparan este evento. |
| Respuesta HTTP ≥ 400 de la página del juego | `onHttpError` | **Sí** | Se usa solo para el documento principal (`game_url`). Un 404 de un asset interno **no** se trata como fallo. |
| La página no termina de cargar en **15 s** | Temporizador propio: se inicia al montar y se cancela en `onLoad` (carga correcta) | **Sí**, para la carga del documento | `onLoad` indica que el HTML cargó, **no** que el juego sea jugable. Un juego que carga su HTML pero se queda en pantalla negra o descargando assets **no** se detecta. Se usa `onLoad` y no `onLoadEnd`, porque `onLoadEnd` también se dispara tras un error. |
| El proceso de renderizado de la WebView muere (p. ej. Android lo mata por falta de RAM) | `onRenderProcessGone` | **Sí**, en Android 8.0+ (API 26) | El manejador debe **desmontar** la WebView afectada; si no se gestiona, la app puede cerrarse. En versiones anteriores de Android no hay aviso. |
| Excepción JavaScript, pantalla negra, juego congelado, WebGL no soportado, controles que no responden | — | **No** | Sin puente JS en el MVP no hay forma fiable de detectarlo. Se cubre con el botón manual. |

**Botón manual "¿No carga? Ver video":** control nativo, visible desde que se abre Game Player, independiente del estado de la WebView. Es la garantía final para la demo.

### 8.3 Reproducción independiente del juego

1. Al activarse el respaldo, Game Player cambia a modo `video`: **desmonta** `GameWebView` y **monta** una instancia nueva, `VideoWebView`. El juego deja de ejecutarse y su JavaScript no interviene en el video.
2. `VideoWebView` carga un HTML mínimo inline con `baseUrl` en el origen del video:
   `<video src="{fallback_video_url}" autoplay muted loop playsinline controls>` con fondo negro y `object-fit: contain`.
3. Usa la misma política de dominios (§7.2) y no carga ningún recurso del juego.
4. Se muestra la etiqueta "Video de gameplay" para que quede claro que no es el juego en vivo.
5. Si `fallback_video_url` es `null`: mensaje "Este juego no está disponible ahora" + botón volver.
6. Si el fallo fue `onRenderProcessGone` por falta de memoria, la nueva WebView arranca un proceso nuevo. Un MP4 de 720p consume mucho menos que un juego, pero si el teléfono sigue sin memoria el video también podría fallar: por eso se prueba en el teléfono de la demo (DEVELOPMENT_PLAN.md §3).
7. El video **solo** se reproduce en Game Player; nunca en el feed.

## 9. Rendimiento y RAM

**Teléfono**
- Feed solo con imágenes; portadas JPG/WebP ~720×1280, < 300 KB.
- Una sola WebView viva; se destruye al salir o al cambiar de modo.
- `FlatList` con ventana pequeña (§4.1) y componentes memorizados.
- Sin Realtime ni sockets abiertos.

**Laptop (6 GB RAM, 2 núcleos, poco disco)**
- Solo Metro + Claude Code + un editor ligero + un navegador con pocas pestañas.
- Sin Android Studio, emulador, Docker ni Supabase CLI.
- Tipos de BD escritos a mano (sin generador local).

## 10. Seguridad

- Toda escritura está protegida por **privilegios de columna + RLS** en Postgres; el cliente solo tiene la clave anon/publishable.
- Un usuario **no puede modificar datos de otros usuarios**: solo inserta/borra sus propios likes y comentarios. En el MVP ningún cliente puede escribir en `profiles` ni en `games` (DATABASE.md §3).
- Los juegos y perfiles de desarrollador solo se crean por SQL desde el dashboard.
- La WebView no expone puente nativo, no abre apps externas y bloquea la navegación fuera de los hosts del juego y del video, con la limitación sobre subrecursos descrita en §7.2.
- `.env` fuera de git; la clave `service_role` nunca va en el cliente.
- Limitaciones de Anonymous Sign-In y medidas anti-abuso: DATABASE.md §8.
