# 🏆 Quiniela Mundial 2026 — Guía de instalación

Esta guía te lleva de cero a tener la app publicada y funcionando con tus amigos. Editás en **VS Code** y publicás en **Vercel** (link fijo, gratis). No hay que saber programar; es copiar, pegar y darle clic.

> **¿Qué vas a tener al final?** Una sola app que cada quien instala en su celular, entra con Google, arma su perfil (nombre + número + selección), pronostica los 104 partidos y compite en quinielas con tabla, chat y premios. Vos (el dueño) metés los resultados reales una sola vez y eso califica a todas las quinielas.

---

## Qué incluye la app

- **Onboarding**: cada quien elige nombre de jugador, número de camiseta y selección favorita → la app se pinta con sus colores y muestra su camiseta.
- **Partidos**: los 104 con fecha, sede y **hora de Costa Rica**; pronóstico de marcador (grupos) o de quién avanza (eliminatoria); se cierra al pitazo; recordatorio al calendario.
- **Quiniela** (con código para invitar): adentro tiene **Tabla** (con 👑 al líder), **Chat** en tiempo real y **Premios**.
- **Premios** del día y de todo el Mundial: 🎯 El más Hachero · 🤡 El Mamador del día · 🔮 Nostradamus · 💩 El Cacas · 📌 El Clavador · 😒 La Recatada. Se comparten a WhatsApp.
- **Mundial**: tabla de grupos y llaves que se llenan solas con los resultados.
- **Admin** (solo vos): metés los marcadores reales.

```
   Tu app (Vercel)  ──►  Supabase (base de datos + login + chat en tiempo real)
       React              ├─ profiles      (usuarios)
                          ├─ leagues       (quinielas)
                          ├─ league_members
                          ├─ predictions   (pronósticos)
                          ├─ results       (resultados reales = solo vos)
                          └─ messages      (chat por quiniela)
                                  ▲
                          Login con Google
```

---

# PARTE A — Backend (Supabase)

## Paso 1 — Crear el proyecto en Supabase

1. Entrá a **https://supabase.com** y creá una cuenta (gratis, podés usar tu Google).
2. Clic en **New project**.
3. Llená:
   - **Name:** `quiniela-mundial-2026` (lo que quieras)
   - **Database Password:** poné una y **guardala**.
   - **Region:** elegí **East US (North Virginia)** — la más cercana a Costa Rica.
4. **Create new project** y esperá ~2 minutos.

## Paso 2 — Crear las tablas (correr el SQL)

1. Menú izquierdo → **SQL Editor → New query**.
2. Abrí el archivo **`schema.sql`** del proyecto, copiá **todo** y pegalo.
3. **Run**. Si ves *"Success. No rows returned"*, listo: ya están las 6 tablas, la seguridad (RLS) y el chat en tiempo real.

## Paso 3 — Activar el login con Google

Se hace una sola vez. Tené abiertas dos pestañas: **Supabase** y **Google Cloud Console**.

### 3a. Copiar la URL de redirección de Supabase
1. Supabase → **Authentication → Sign In / Providers → Google**.
2. Copiá el campo **Callback URL (for OAuth)**, algo como:
   ```
   https://abcdxyz.supabase.co/auth/v1/callback
   ```

### 3b. Crear las credenciales en Google
1. Entrá a **https://console.cloud.google.com** y creá un proyecto nuevo.
2. **APIs & Services → OAuth consent screen**:
   - **User Type:** External → Create.
   - Nombre de la app (`Quiniela Mundial 2026`), tu correo de soporte y de contacto. Save and continue hasta el final.
   - En **Audience / Test users** agregá los Gmail de **vos y tus amigos** (o luego **Publish app** para que entre cualquiera).
3. **APIs & Services → Credentials → Create Credentials → OAuth client ID**:
   - **Application type:** Web application.
   - **Authorized redirect URIs:** pegá la **Callback URL** del paso 3a.
   - Los **Authorized JavaScript origins** (la URL de tu app) los agregás en el **Paso 8**, cuando ya tengas el link de Vercel. Por ahora dejalo así.
   - Create.
4. Guardá el **Client ID** y el **Client Secret**.

### 3c. Pegar las credenciales en Supabase
1. Supabase → **Authentication → Providers → Google**.
2. Activá **Enable Sign in with Google**, pegá **Client ID** y **Client Secret**, **Save**.

## Paso 4 — Conseguir las llaves del proyecto

1. Supabase → **Project Settings (⚙️) → API**.
2. Copiá:
   - **Project URL** → ej. `https://abcdxyz.supabase.co`
   - **Project API keys → `anon` `public`** → llave larga que empieza con `eyJ...`

(La llave `anon` es pública; la seguridad la dan las reglas RLS del Paso 2.)

---

# PARTE B — La app (VS Code → GitHub → Vercel)

> Requisitos (una vez): **Node.js** instalado (ya lo tenés), cuenta de **GitHub** y cuenta de **Vercel** (podés entrar a Vercel con tu GitHub).

## Paso 5 — Abrir en VS Code, configurar y probar

1. Abrí la carpeta del proyecto en **VS Code**.
2. Creá un archivo **`.env`** en la raíz con tus llaves del Paso 4:
   ```
   VITE_SUPABASE_URL=https://abcdxyz.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOi...tu-llave-larga...
   ```
3. En la terminal de VS Code:
   ```bash
   npm install
   npm run dev
   ```
4. Abrí la URL que muestra (ej. `http://localhost:5173`).
   - Para que el login funcione en local, agregá `http://localhost:5173` en **Google Cloud → Credentials → tu OAuth client → Authorized JavaScript origins**, y en **Supabase → Authentication → URL Configuration**.

## Paso 6 — Subir a GitHub

```bash
git init
git add .
git commit -m "Quiniela Mundial 2026"
```
Creá un repo nuevo en **github.com** (botón **New**) y corré lo que te muestra para "push an existing repository":
```bash
git remote add origin https://github.com/TU-USUARIO/TU-REPO.git
git branch -M main
git push -u origin main
```
> El archivo **`.env` NO se sube** (ya viene un `.gitignore` que lo excluye). Las llaves se ponen aparte en Vercel.

## Paso 7 — Publicar en Vercel

1. Entrá a **vercel.com → Add New → Project → Import** tu repo de GitHub.
2. Vercel detecta Vite solito (Framework: *Vite*, Build: `npm run build`, Output: `dist`). No cambies nada.
3. En **Environment Variables** agregá las dos llaves (las mismas del `.env`):
   - `VITE_SUPABASE_URL` = tu Project URL
   - `VITE_SUPABASE_ANON_KEY` = tu anon key
4. **Deploy.** En ~1 minuto te da un link fijo, ej. `https://quiniela-mundial.vercel.app`.

> Cada vez que hagas `git push`, Vercel reconstruye y actualiza la app sola.

## Paso 8 — Apuntar el login a tu link de Vercel

Con la URL de Vercel ya lista:
- **Google Cloud → Credentials → tu OAuth client → Authorized JavaScript origins:** agregá la URL de Vercel.
- **Supabase → Authentication → URL Configuration:** ponela como **Site URL** y agregala en **Redirect URLs**. Guardá.

---

# PARTE C — Terminar

## Paso 9 — Hacerte admin (después de entrar la primera vez)

> Se hace **después** de entrar una vez con Google (tu perfil se crea al primer ingreso).

1. Entrá a la app (tu link de Vercel) con tu Google y completá tu perfil.
2. Supabase → **SQL Editor → New query**:
   ```sql
   select id, display_name from profiles;
   ```
3. Copiá **tu** `id` y corré (reemplazando el UUID):
   ```sql
   update profiles set is_super_admin = true where id = 'PEGA-TU-UUID-AQUI';
   ```
4. Recargá la app: aparece el panel **Admin** para meter resultados. (Para un co-admin de confianza, repetí con su UUID.)

## Paso 10 — Instalar como app en el celular (PWA)

1. Abrí el link de Vercel en el celular.
2. **Android (Chrome):** menú ⋮ → **Instalar app / Agregar a pantalla de inicio**.
3. **iPhone (Safari):** **Compartir** → **Agregar a inicio**.

Los íconos `public/icon-192.png` y `public/icon-512.png` ya vienen en el proyecto.

## Paso 11 — Invitar a tus amigos

1. En la app: **Quiniela → Crear** → ponele nombre. Te da un **código** tipo `WC-7K9PQ`.
2. Abrí la quiniela → **Invitar**: abre WhatsApp con el **link + código**.
3. Tu amigo toca el link → entra con Google → arma su perfil → **Unirme**. ¡Ya está en tu tabla!

> Una persona puede estar en **varias** quinielas y sus pronósticos cuentan en todas.

---

## ¿Cómo funciona por dentro?

**Pronósticos**
- **Grupos:** pronosticás el **marcador** (ej. 2–1).
- **Eliminatoria:** elegís **quién avanza** en cada cruce real (se desbloquea conforme los resultados definen las llaves).
- Cada partido se **cierra a la hora de inicio** (hora de Costa Rica).

**Puntos** (ajustables en `src/worldcup.js`, constante `SCORING`)
- Grupo: **3** marcador exacto · **1** acertar el resultado.
- Eliminatoria escalada: 32avos **2**, octavos **3**, cuartos **5**, semis **7**, 3er puesto **3**, **final 10** (incluye bonus de campeón).

**Premios y apodos**: los nombres y reglas viven en `src/worldcup.js` (función `computeAwards`); cambialos a gusto.

**Admin (solo vos)**: pestaña **Admin** → tocás un partido → metés el marcador real (si hay empate en eliminatoria, elegís quién pasó por penales). Eso **califica a todos** y **llena las llaves** solas.

---

## Cosas que conviene saber (y cómo endurecer luego)

Para una quiniela entre amigos esto está bien así. Si querés más rigor:

1. **Los pronósticos son técnicamente legibles** vía la API por otros miembros (no en la interfaz). *Futuro:* calcular puntos en el servidor (Supabase Edge Function) y ocultar `predictions` hasta el inicio de cada partido.
2. **El cierre por hora es del lado del cliente.** *Futuro:* un trigger en `predictions` que rechace cambios si el partido ya empezó.
3. **Tercer lugar:** la app arma un cruce **válido** de los 8 mejores terceros; puede diferir de la fila exacta del Anexo C de FIFA cuando hay varias combinaciones válidas.
4. **Horas y sedes** son del calendario oficial (sorteo 5-dic-2025). Si FIFA mueve algo, se ajusta en `MATCHES` dentro de `src/worldcup.js`.

---

## Resumen exprés

| Paso | Dónde | Qué hacés |
|---|---|---|
| 1 | Supabase | Crear proyecto |
| 2 | Supabase → SQL | Pegar y correr `schema.sql` |
| 3 | Google + Supabase | Activar login con Google |
| 4 | Supabase → API | Copiar Project URL + anon key |
| 5 | VS Code | Crear `.env`, `npm install`, `npm run dev` |
| 6 | GitHub | `git push` (sin el `.env`) |
| 7 | Vercel | Import repo + 2 variables + Deploy |
| 8 | Google + Supabase | Apuntar el login a la URL de Vercel |
| 9 | Supabase → SQL | Hacerte `is_super_admin` (tras entrar 1 vez) |
| 10 | Celular | Instalar como PWA |
| 11 | App | Crear quiniela e invitar por WhatsApp |

¡Listo! Que gane el mejor. ⚽
