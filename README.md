# IndieLoop

Aplicación móvil para **descubrir y jugar videojuegos indie** con un feed vertical al estilo TikTok.
Desliza, toca **▶ Jugar**, da like, comenta y visita el perfil del desarrollador.

> Estado: **planificación**. Todavía no existe código de la app. Ver [docs/DEVELOPMENT_PLAN.md](docs/DEVELOPMENT_PLAN.md).

## Stack

| Capa | Tecnología |
|---|---|
| App | React Native + **Expo (managed workflow)** + TypeScript |
| Navegación | Expo Router |
| Backend | **Supabase Cloud** (Postgres + Auth anónima + Storage) |
| Juegos | HTML5 externos cargados en `react-native-webview` |
| Pruebas | **Expo Go** en un teléfono Android físico (código QR) |

Sin Android Studio, sin emulador, sin Docker y sin Supabase CLI. Todo el backend se configura desde el dashboard web de Supabase.

## Documentación

| Documento | Contenido |
|---|---|
| [docs/PRODUCT.md](docs/PRODUCT.md) | Visión, usuarios, alcance del MVP y qué queda fuera |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Pantallas, estructura de carpetas, flujo de datos, estrategia HTML5 y respaldo con video |
| [docs/DATABASE.md](docs/DATABASE.md) | Esquema, relaciones, RLS y SQL listo para pegar en el SQL Editor |
| [docs/DEVELOPMENT_PLAN.md](docs/DEVELOPMENT_PLAN.md) | Plan de 60 minutos, preparación previa y checklist de demo |

## Arranque rápido (cuando exista el proyecto)

Requisitos: Node.js y npm (ya instalados), la app **Expo Go** en el teléfono y un proyecto de Supabase Cloud.

```bash
npm install
npx expo start            # escanear el QR con Expo Go (misma red Wi-Fi)
npx expo start --tunnel   # si la red bloquea la conexión LAN
```

### Variables de entorno (`.env`, nunca se sube a git)

```
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon / publishable key>
```

Solo se usa la clave **anon/publishable** en la app. La clave `service_role` **nunca** va en el cliente ni en el repositorio. La seguridad de los datos depende de las políticas RLS descritas en [docs/DATABASE.md](docs/DATABASE.md).

## Principios del proyecto

1. **El feed nunca ejecuta juegos.** Solo muestra portadas (imágenes).
2. **Solo una WebView viva a la vez**, únicamente dentro de Game Player.
3. **Compatible con Expo Go**: sin módulos nativos propios ni compilaciones locales.
4. **Mínimas dependencias**: sin librerías de estado globales; hooks propios sobre `supabase-js`.
5. **Bajo consumo de RAM**, tanto en el teléfono como en la laptop de desarrollo (6 GB).
