-- ════════════════════════════════════════════════════════════════════
--  QUINIELA MUNDIAL 2026 — Esquema de base de datos (Supabase / Postgres)
--  Pega TODO esto en Supabase → SQL Editor → New query → Run.
-- ════════════════════════════════════════════════════════════════════

-- ---------- 1. PERFILES (1 por usuario de Google) ----------
create table if not exists profiles (
  id             uuid primary key references auth.users(id) on delete cascade,
  display_name   text not null default 'Jugador',
  favorite_team  text,                       -- id de selección (ej. 'mx')
  jersey_number  int,                         -- número de camiseta (0-99)
  is_super_admin boolean not null default false,
  created_at     timestamptz not null default now()
);
-- Si ya habías creado la tabla antes, agrega la columna nueva sin perder datos:
alter table profiles add column if not exists jersey_number int;

-- ---------- 2. QUINIELAS (ligas) ----------
create table if not exists leagues (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  code       text not null unique,           -- código de acceso (ej. 'WC-7K9PQ')
  owner      uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- ---------- 3. MIEMBROS DE CADA QUINIELA ----------
create table if not exists league_members (
  league_id uuid not null references leagues(id) on delete cascade,
  user_id   uuid not null references profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (league_id, user_id)
);

-- ---------- 4. PRONÓSTICOS (1 por usuario y partido) ----------
--  Grupos: pred_h / pred_a.  Eliminatoria: pred_winner (id de la selección).
create table if not exists predictions (
  user_id     uuid not null references profiles(id) on delete cascade,
  match_no    int  not null,                 -- 1..104
  pred_h      int,
  pred_a      int,
  pred_winner text,
  updated_at  timestamptz not null default now(),
  primary key (user_id, match_no)
);

-- ---------- 5. RESULTADOS REALES (globales, los mete el admin) ----------
create table if not exists results (
  match_no   int  primary key,               -- 1..104
  real_h     int  not null,
  real_a     int  not null,
  real_pen   text,                            -- 'h' | 'a' (solo si hubo penales)
  updated_at timestamptz not null default now()
);

-- ════════════════════════════════════════════════════════════════════
--  SEGURIDAD (Row Level Security). Activar en todas las tablas:
-- ════════════════════════════════════════════════════════════════════
alter table profiles       enable row level security;
alter table leagues        enable row level security;
alter table league_members enable row level security;
alter table predictions    enable row level security;
alter table results        enable row level security;

-- Helper: ¿el usuario actual es super admin?
create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_super_admin from profiles where id = auth.uid()), false);
$$;

-- ---- PROFILES ----
create policy "perfiles visibles para usuarios autenticados"
  on profiles for select to authenticated using (true);
create policy "crear mi propio perfil"
  on profiles for insert to authenticated with check (id = auth.uid());
create policy "editar mi propio perfil"
  on profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- ---- LEAGUES ----  (lectura abierta a autenticados para poder unirse por código)
create policy "ligas visibles para autenticados"
  on leagues for select to authenticated using (true);
create policy "crear liga (yo soy dueño)"
  on leagues for insert to authenticated with check (owner = auth.uid());
create policy "dueño edita su liga"
  on leagues for update to authenticated using (owner = auth.uid());
create policy "dueño borra su liga"
  on leagues for delete to authenticated using (owner = auth.uid());

-- ---- LEAGUE_MEMBERS ----
create policy "membresías visibles para autenticados"
  on league_members for select to authenticated using (true);
create policy "unirme a una liga (a mí mismo)"
  on league_members for insert to authenticated with check (user_id = auth.uid());
create policy "salirme de una liga"
  on league_members for delete to authenticated using (user_id = auth.uid());

-- ---- PREDICTIONS ----
-- Lectura abierta a autenticados (necesario para calcular puntos de otros).
-- NOTA: esto deja los pronósticos técnicamente legibles vía API. Para una
-- quiniela entre amigos es aceptable. Ver README → "Endurecer luego".
create policy "pronósticos visibles para autenticados"
  on predictions for select to authenticated using (true);
create policy "crear mis pronósticos"
  on predictions for insert to authenticated with check (user_id = auth.uid());
create policy "editar mis pronósticos"
  on predictions for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---- RESULTS ----  (todos leen; solo admin escribe)
create policy "resultados visibles para autenticados"
  on results for select to authenticated using (true);
create policy "solo admin crea resultados"
  on results for insert to authenticated with check (is_admin());
create policy "solo admin edita resultados"
  on results for update to authenticated using (is_admin()) with check (is_admin());

-- ════════════════════════════════════════════════════════════════════
--  HAZTE ADMIN (corre esto DESPUÉS de entrar una vez con Google).
--  Busca tu id con:   select id, display_name from profiles;
--  Luego:
--    update profiles set is_super_admin = true where id = 'TU-UUID-AQUI';
-- ════════════════════════════════════════════════════════════════════

-- ════════════════════════════════════════════════════════════════════
--  CHAT INTERNO POR QUINIELA (con tiempo real)
--  Pegá esto también en el SQL Editor (o todo el archivo de una vez).
-- ════════════════════════════════════════════════════════════════════
create table if not exists messages (
  id         bigint generated always as identity primary key,
  league_id  uuid not null references leagues(id) on delete cascade,
  user_id    uuid not null references profiles(id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists messages_league_idx on messages(league_id, created_at);

alter table messages enable row level security;

-- Leer el chat solo si sos miembro de esa quiniela
create policy "leer chat de mi liga" on messages for select to authenticated
  using (exists (select 1 from league_members lm
                 where lm.league_id = messages.league_id and lm.user_id = auth.uid()));

-- Escribir solo como vos mismo y solo en quinielas donde sos miembro
create policy "escribir en chat de mi liga" on messages for insert to authenticated
  with check (user_id = auth.uid()
              and exists (select 1 from league_members lm
                          where lm.league_id = messages.league_id and lm.user_id = auth.uid()));

-- Activar realtime para que los mensajes lleguen al instante
alter publication supabase_realtime add table messages;
