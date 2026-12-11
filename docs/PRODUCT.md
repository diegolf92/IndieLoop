# IndieLoop — Producto

## Visión

Los juegos indie tienen problemas de descubrimiento: las tiendas favorecen títulos grandes y probar un juego exige descargarlo.
IndieLoop convierte el descubrimiento en un **feed vertical**: cada pantalla es un juego, y con un toque se juega al instante en el navegador integrado, sin instalar nada.

## Usuarios del MVP

| Usuario | Qué hace en el MVP |
|---|---|
| **Jugador** | Recorre el feed, juega, da like, comenta, visita perfiles de desarrolladores. Entra automáticamente con una **sesión anónima** (sin registro). |
| **Desarrollador** | Tiene un perfil público con sus juegos. En el MVP sus juegos se cargan **manualmente por SQL** (no hay subida desde la app). |

## Alcance del MVP

### Incluido

1. **Feed vertical** de juegos, paginado, una tarjeta por pantalla: portada, título, desarrollador, contador de likes y comentarios, botón **▶ Jugar**.
2. **Game Player**: juego HTML5 a pantalla completa en orientación **vertical**. Si el juego no carga, **respaldo con video** de gameplay.
3. **Likes**: dar y quitar like (uno por usuario y juego).
4. **Comments**: ver los comentarios de un juego y publicar uno nuevo; borrar los propios.
5. **Developer Profile**: avatar, nombre, bio y lista de juegos del desarrollador.
6. **Sesión anónima automática** con Supabase Anonymous Sign-In: los usuarios anónimos pueden dar likes y comentar.

### Reglas de producto

- El feed **nunca** ejecuta juegos ni reproduce videos automáticamente: solo muestra imágenes.
- Un juego HTML5 se carga **únicamente** al entrar en Game Player y se descarga de memoria al salir.
- Los juegos del MVP son **verticales**, táctiles y ligeros (objetivo < 20 MB).
- Solo se publican juegos propios o con permiso explícito para embeberlos.

### Fuera del MVP (no se diseña ni se implementa)

- Subida de juegos desde la app / panel de desarrollador.
- Registro con email, login social, vinculación de la cuenta anónima.
- Seguir desarrolladores, notificaciones, mensajes.
- Búsqueda, categorías, recomendaciones personalizadas.
- Juegos en orientación horizontal.
- Previews de video en el feed.
- Editar comentarios, respuestas, moderación avanzada.
- Monetización, analítica, iOS.

## Criterios de éxito de la demo

- Abrir la app en Expo Go y ver el feed con 3–5 juegos en menos de 5 segundos.
- Deslizar entre juegos con fluidez.
- Jugar al menos un juego HTML5 en vivo; si falla, mostrar su video de respaldo sin salir de la app.
- Dar like y comentar; los contadores se actualizan.
- Abrir el perfil de un desarrollador y ver sus juegos.
