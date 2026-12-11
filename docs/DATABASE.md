# IndieLoop — Base de datos (Supabase)

Todo se ejecuta desde el **SQL Editor** del dashboard de Supabase Cloud (sin CLI). Ejecutar los bloques de §4 **en orden**.

## 1. Entidades y relaciones

```
auth.users ──1:1── profiles ──1:N── games
                      │               │
                      ├──1:N── likes ──N:1──┤      (PK compuesta user_id + game_id)
                      │               │
                      └──1:N── comments ─N:1┘
```

| Relación | Clave | Al borrar el padre |
|---|---|---|
| `auth.users` → `profiles` | `profiles.id` = `auth.users.id` | cascade |
| `profiles` → `games` | `games.developer_id` | cascade |
| `profiles` → `likes` | `likes.user_id` | cascade |
| `games` → `likes` | `likes.game_id` | cascade |
| `profiles` → `comments` | `comments.user_id` | cascade |
| `games` → `comments` | `comments.game_id` | cascade |

- `likes` y `comments` referencian a `profiles` (no a `auth.users`) para que PostgREST pueda embeber el autor: `author:profiles(...)`.
- Un desarrollador es un `profile` con `is_developer = true`.
- `likes_count` y `comments_count` son contadores desnormalizados mantenidos por triggers.
- Borrar un usuario en Authentication borra en cascada su perfil, sus likes y sus comentarios (los contadores se ajustan solos).

## 2. Tablas

### profiles
| Columna | Tipo | Notas |
|---|---|---|
| `id` | uuid PK | FK → `auth.users.id` |
| `username` | text, único | 3–30 caracteres. Autogenerado para anónimos (`player_xxxxxxxxxxxx`) |
| `display_name` | text | ≤ 50 |
| `avatar_url` | text | nullable |
| `bio` | text | ≤ 300, nullable |
| `is_developer` | boolean | default `false` |
| `created_at` | timestamptz | default `now()` |

### games
| Columna | Tipo | Notas |
|---|---|---|
| `id` | uuid PK | `gen_random_uuid()` |
| `developer_id` | uuid | FK → `profiles.id` |
| `title` | text | 1–80 |
| `description` | text | ≤ 500 |
| `cover_url` | text | Imagen vertical (Storage `media/covers/`), solo `https://` |
| `game_url` | text | `index.html` del build HTML5 externo, solo `https://` |
| `fallback_video_url` | text | nullable. MP4 vertical (Storage `media/videos/`), solo `https://` |
| `likes_count` | integer | ≥ 0, mantenido por trigger |
| `comments_count` | integer | ≥ 0, mantenido por trigger |
| `created_at` | timestamptz | orden del feed |

### likes
| Columna | Tipo | Notas |
|---|---|---|
| `user_id` | uuid | FK → `profiles.id` |
| `game_id` | uuid | FK → `games.id` |
| `created_at` | timestamptz | lo fija el servidor |
| PK | `(user_id, game_id)` | Impide likes duplicados |

### comments
| Columna | Tipo | Notas |
|---|---|---|
| `id` | uuid PK | lo fija el servidor |
| `game_id` | uuid | FK → `games.id` |
| `user_id` | uuid | FK → `profiles.id` |
| `body` | text | 1–500 caracteres (sin contar espacios extremos) |
| `created_at` | timestamptz | lo fija el servidor |

## 3. Modelo de seguridad

Roles de Supabase:
- `anon`: petición sin sesión.
- `authenticated`: cualquier usuario con sesión, **incluidos los anónimos** (`is_anonymous = true` en el JWT).

La seguridad tiene dos capas que deben coincidir:
1. **Privilegios** (`GRANT`): qué operaciones y **qué columnas** puede tocar cada rol.
2. **RLS** (`POLICY`): sobre **qué filas** se permite esa operación.

Una escritura solo funciona si ambas capas la permiten. Se parte de `revoke all` y se concede lo mínimo.

| Tabla | Rol | Privilegio (columnas) | Política RLS (filas) |
|---|---|---|---|
| `profiles` | anon, authenticated | `SELECT` | todas |
| `profiles` | — | sin `INSERT`/`UPDATE`/`DELETE` | — (las filas las crea el trigger `handle_new_user`) |
| `games` | anon, authenticated | `SELECT` | todas |
| `games` | — | sin escritura | — (solo SQL de administrador; contadores vía trigger) |
| `likes` | anon, authenticated | `SELECT` | todas |
| `likes` | authenticated | `INSERT (user_id, game_id)` | `user_id = auth.uid()` |
| `likes` | authenticated | `DELETE` | `user_id = auth.uid()` |
| `comments` | anon, authenticated | `SELECT` | todas |
| `comments` | authenticated | `INSERT (game_id, user_id, body)` | `user_id = auth.uid()` + límite de frecuencia (trigger) |
| `comments` | authenticated | `DELETE` | `user_id = auth.uid()` |

Garantías:
- **Ningún usuario puede modificar datos de otro usuario**: toda escritura de cliente exige `user_id = auth.uid()`.
- No existe `UPDATE` de cliente en ninguna tabla: sin privilegio ni política.
- El cliente no puede fijar `id` ni `created_at`, ni tocar contadores, `is_developer` o perfiles.
- Los usuarios anónimos **pueden dar likes y comentar** porque tienen rol `authenticated`.
- Las funciones de trigger usan `security definer` con `search_path = ''` para escribir en tablas que el cliente no puede tocar. Devuelven `trigger`, así que no se pueden invocar como RPC.

## 4. SQL

### 4.1 Tablas e índices

```sql
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text not null unique check (char_length(username) between 3 and 30),
  display_name text check (char_length(display_name) <= 50),
  avatar_url   text check (avatar_url is null or avatar_url like 'https://%'),
  bio          text check (char_length(bio) <= 300),
  is_developer boolean not null default false,
  created_at   timestamptz not null default now()
);

create table public.games (
  id                 uuid primary key default gen_random_uuid(),
  developer_id       uuid not null references public.profiles (id) on delete cascade,
  title              text not null check (char_length(title) between 1 and 80),
  description        text check (char_length(description) <= 500),
  cover_url          text not null check (cover_url like 'https://%'),
  game_url           text not null check (game_url like 'https://%'),
  fallback_video_url text check (fallback_video_url is null or fallback_video_url like 'https://%'),
  likes_count        integer not null default 0 check (likes_count >= 0),
  comments_count     integer not null default 0 check (comments_count >= 0),
  created_at         timestamptz not null default now()
);

create table public.likes (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  game_id    uuid not null references public.games (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, game_id)
);

create table public.comments (
  id         uuid primary key default gen_random_uuid(),
  game_id    uuid not null references public.games (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  body       text not null check (char_length(trim(body)) between 1 and 500),
  created_at timestamptz not null default now()
);

create index games_created_at_idx on public.games (created_at desc);
create index games_developer_idx  on public.games (developer_id, created_at desc);
create index likes_game_idx       on public.likes (game_id);
create index comments_game_idx    on public.comments (game_id, created_at desc);
create index comments_user_idx    on public.comments (user_id, created_at desc);
```

### 4.2 Perfil automático al crear un usuario (incluye anónimos)

```sql
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    'player_' || substr(replace(new.id::text, '-', ''), 1, 12),
    'Jugador'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
```

### 4.3 Contadores

```sql
create or replace function public.update_game_likes_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.games set likes_count = likes_count + 1 where id = new.game_id;
    return new;
  else
    update public.games set likes_count = greatest(likes_count - 1, 0) where id = old.game_id;
    return old;
  end if;
end;
$$;

create trigger likes_count_trg
  after insert or delete on public.likes
  for each row execute function public.update_game_likes_count();

create or replace function public.update_game_comments_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.games set comments_count = comments_count + 1 where id = new.game_id;
    return new;
  else
    update public.games set comments_count = greatest(comments_count - 1, 0) where id = old.game_id;
    return old;
  end if;
end;
$$;

create trigger comments_count_trg
  after insert or delete on public.comments
  for each row execute function public.update_game_comments_count();
```

### 4.4 Límite de frecuencia de comentarios (anti-abuso)

Máximo **5 comentarios por minuto por usuario**. Se aplica en el servidor, así que no se puede saltar desde el cliente.

```sql
create or replace function public.enforce_comment_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (
    select count(*) from public.comments
    where user_id = new.user_id
      and created_at > now() - interval '1 minute'
  ) >= 5 then
    raise exception 'rate_limit: demasiados comentarios, espera un minuto'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger comments_rate_limit_trg
  before insert on public.comments
  for each row execute function public.enforce_comment_rate_limit();
```

### 4.5 Privilegios de tabla y columna

```sql
-- Punto de partida: ningún privilegio para los roles de cliente
revoke all on table public.profiles, public.games, public.likes, public.comments
  from anon, authenticated;

-- Lectura pública en las cuatro tablas
grant select on table public.profiles, public.games, public.likes, public.comments
  to anon, authenticated;

-- likes: crear (solo columnas necesarias) y borrar
grant insert (user_id, game_id) on public.likes to authenticated;
grant delete on public.likes to authenticated;

-- comments: crear (solo columnas necesarias) y borrar
grant insert (game_id, user_id, body) on public.comments to authenticated;
grant delete on public.comments to authenticated;

-- profiles y games: sin privilegios de escritura para clientes
```

### 4.6 Row Level Security

```sql
alter table public.profiles enable row level security;
alter table public.games    enable row level security;
alter table public.likes    enable row level security;
alter table public.comments enable row level security;

-- profiles: solo lectura
create policy "profiles: lectura pública"
  on public.profiles for select to anon, authenticated using (true);

-- games: solo lectura
create policy "games: lectura pública"
  on public.games for select to anon, authenticated using (true);

-- likes
create policy "likes: lectura pública"
  on public.likes for select to anon, authenticated using (true);
create policy "likes: crear solo los propios"
  on public.likes for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "likes: borrar solo los propios"
  on public.likes for delete to authenticated
  using ((select auth.uid()) = user_id);

-- comments
create policy "comments: lectura pública"
  on public.comments for select to anon, authenticated using (true);
create policy "comments: crear solo los propios"
  on public.comments for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "comments: borrar solo los propios"
  on public.comments for delete to authenticated
  using ((select auth.uid()) = user_id);
```

Coherencia entre capas: cada política de escritura tiene su privilegio correspondiente en §4.5, y viceversa. No hay políticas de `UPDATE` en ninguna tabla ni de escritura en `profiles`/`games`; con RLS activo, lo que no se permite explícitamente queda denegado.

## 5. Configuración en el dashboard

1. **Authentication → Sign In / Providers → Allow anonymous sign-ins**: activar.
2. **Authentication → Rate Limits**: revisar el límite de altas anónimas (por defecto 30 por hora por IP; ver §8).
3. **Storage → New bucket** `media`, **público**. Carpetas: `covers/`, `avatars/`, `videos/`. Los archivos se suben desde el dashboard; no hay subida desde la app, así que **no** se crean políticas de escritura en Storage.
4. **Project Settings → API**: copiar la URL y la clave anon/publishable al `.env` local.

URL pública de un archivo:
`https://<project-ref>.supabase.co/storage/v1/object/public/media/<carpeta>/<archivo>`

## 6. Datos de ejemplo (seed)

Los perfiles dependen de `auth.users`, así que los desarrolladores se crean primero en **Authentication → Users → Add user** (email + contraseña, *Auto Confirm*), por ejemplo `dev1@example.com` y `dev2@example.com`. El trigger crea su perfil. Después, en el SQL Editor (rol administrador, que no está sujeto a estas restricciones):

```sql
update public.profiles p
set username = 'pixelforge', display_name = 'Pixel Forge',
    bio = 'Estudio indie de juegos arcade.', is_developer = true
from auth.users u
where u.id = p.id and u.email = 'dev1@example.com';

update public.profiles p
set username = 'tinyloops', display_name = 'Tiny Loops',
    bio = 'Puzzles cortos para el móvil.', is_developer = true
from auth.users u
where u.id = p.id and u.email = 'dev2@example.com';

insert into public.games (developer_id, title, description, cover_url, game_url, fallback_video_url)
select p.id, v.title, v.description, v.cover_url, v.game_url, v.fallback_video_url
from (values
  ('pixelforge', '<Título 1>', '<Descripción>', '<cover_url>', '<game_url>', '<video_url>'),
  ('tinyloops',  '<Título 2>', '<Descripción>', '<cover_url>', '<game_url>', '<video_url>')
) as v(username, title, description, cover_url, game_url, fallback_video_url)
join public.profiles p on p.username = v.username;
```

Sustituir los `<...>` por valores reales. Para la demo, **todos** los juegos deben tener `fallback_video_url`.

## 7. Verificación rápida de seguridad

Desde la app (o con la clave anon), comprobar que:

- [ ] Sin sesión se puede leer `games`, `profiles`, `likes`, `comments`, pero no escribir en ninguna.
- [ ] Con sesión anónima se puede insertar un like y un comentario propios.
- [ ] Insertar un like o comentario con otro `user_id` falla.
- [ ] Borrar el like o comentario de otro usuario no afecta ninguna fila.
- [ ] Cualquier `update` sobre `profiles`, `games`, `likes` o `comments` falla.
- [ ] Enviar `created_at` o `id` en un insert falla (privilegio de columna).
- [ ] El sexto comentario en menos de un minuto falla con `rate_limit`.
- [ ] `likes_count` y `comments_count` cambian al dar like y comentar.

## 8. Anonymous Sign-In: limitaciones y medidas anti-abuso

### 8.1 Limitaciones

| Limitación | Consecuencia en IndieLoop |
|---|---|
| La sesión vive solo en el dispositivo (AsyncStorage dentro de Expo Go) | Si se borran los datos de Expo Go, se reinstala o se cambia de teléfono, se crea un usuario nuevo. Los likes y comentarios anteriores quedan con el usuario viejo y ya no se pueden borrar desde la app. |
| No hay recuperación de cuenta | En el MVP no se vincula la cuenta anónima con email ni con otro proveedor (Supabase lo permite; queda fuera del MVP). |
| Cada sesión nueva crea una fila en `auth.users` y otra en `profiles` | La base de datos crece con usuarios abandonados; necesita limpieza periódica (§8.3). |
| Límite de altas anónimas por IP (por defecto **30 por hora**) | En un evento con muchos teléfonos detrás de la misma IP se puede alcanzar. La app pasa a solo lectura (ARCHITECTURE.md §6.1) y el límite se ajusta en Authentication → Rate Limits. |
| Crear identidades es gratis para cualquiera | Sin medidas, una persona podría generar muchas cuentas para spam de comentarios o inflar likes. |
| Los usuarios anónimos tienen rol `authenticated` | Cualquier política "solo usuarios con sesión" los incluye. Si en el futuro algo debe excluirlos, la política debe comprobar `(auth.jwt() ->> 'is_anonymous')::boolean`. |

### 8.2 Medidas incluidas en el MVP

| Medida | Dónde |
|---|---|
| Límite de altas anónimas por IP | Supabase Auth → Rate Limits |
| Un like por usuario y juego | PK `(user_id, game_id)` |
| Máximo 5 comentarios por minuto por usuario | Trigger §4.4 |
| Comentarios de 1–500 caracteres | `check` en `comments.body` |
| Sin escritura en `profiles` y `games` desde el cliente | Privilegios §4.5 + RLS §4.6 (evita suplantar desarrolladores o alterar juegos) |
| Sin `UPDATE` de cliente; sin `id`/`created_at` falsificados | Privilegios de columna §4.5 |
| Moderación manual | Borrar comentarios desde Table Editor; borrar un usuario abusivo en Authentication → Users (cascada a sus likes y comentarios) |

### 8.3 Limpieza de usuarios anónimos abandonados (manual, SQL Editor)

Borra usuarios anónimos de más de 30 días **sin** likes ni comentarios (no altera contenido visible):

```sql
delete from auth.users u
where u.is_anonymous
  and u.created_at < now() - interval '30 days'
  and not exists (select 1 from public.likes    l where l.user_id = u.id)
  and not exists (select 1 from public.comments c where c.user_id = u.id);
```

### 8.4 Fuera del MVP (recomendado antes de un lanzamiento público)

- CAPTCHA (Cloudflare Turnstile o hCaptcha) en `signInAnonymously`, que Supabase soporta pero requiere un widget en la app.
- Vincular la cuenta anónima a email u OAuth.
- Reportar comentarios y moderación desde la app.

## 9. Tipos TypeScript

`src/types/database.ts` se escribe a mano con las cuatro tablas (sin Supabase CLI). Si el esquema cambia, este documento y ese archivo se actualizan juntos.
