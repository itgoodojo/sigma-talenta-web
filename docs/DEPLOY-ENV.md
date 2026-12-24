# Dokploy env & deploy notes — sigma-talenta-web + sigma-talenta-api

This file lists every environment variable you need to place in Dokploy for the
group portal (sigma-talenta.com) and the API (api.sigma-talenta.com). Values in
`<...>` are placeholders — never commit real secrets.

## 1. Frontend — sigma-talenta-web (Docker)

### Build args (required)
`NEXT_PUBLIC_*` is inlined into the bundle by `next build`, so Dokploy must pass
these as **Build Args** (not just runtime env). Changing either requires a rebuild.

| Variable | Value | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `https://api.sigma-talenta.com` | API base URL, no trailing slash. Also used by the `/uploads/*` rewrite. |
| `NEXT_PUBLIC_SITE_URL` | `https://sigma-talenta.com` | Public origin, no trailing slash. Used for canonical, hreflang, sitemap and OG image URLs. Must be https + real domain in production. |

### Runtime env

| Variable | Value | Notes |
| --- | --- | --- |
| `NODE_ENV` | `production` | Already set in the Dockerfile |
| `PORT` | `3000` | Container listens on 3000 |
| `HOSTNAME` | `0.0.0.0` | Set in Dockerfile / entrypoint |
| `NEXT_TELEMETRY_DISABLED` | `1` | Optional, already set in Dockerfile |

### Dokploy settings
- Build: Dockerfile in repo root (multi-stage; runner uses `.next/standalone`).
- Container port: `3000`; healthcheck: `GET /`.
- Domain: `sigma-talenta.com` (add `www.sigma-talenta.com` as a redirect to the apex if wanted).
- If `NEXT_PUBLIC_SITE_URL` is wrong or empty at build time, canonical/sitemap/OG URLs will point at `localhost` — always set the build args above.

## 2. Backend — sigma-talenta-api (Docker)

### Required at runtime (`NODE_ENV=production` fails fast if missing)

| Variable | Value | Notes |
| --- | --- | --- |
| `NODE_ENV` | `production` | Already `ENV` in the API Dockerfile |
| `PORT` | `3000` | API Dockerfile default |
| `DATABASE_URL` | `postgres://<user>:<pass>@<host>:5432/<db>` | Dokploy Postgres internal connection string |
| `DB_SSL` | `false` | `true` only if the Postgres provider requires SSL |
| `JWT_SECRET` | `<random 32+ chars>` | API refuses to boot in production when empty |
| `JWT_EXPIRES_IN` | `8h` | Optional (default `8h`) |

### CORS

| Variable | Value |
| --- | --- |
| `CORS_ORIGINS` | `https://sigma-talenta.com,https://www.sigma-talenta.com,https://professional.sigma-talenta.com,https://manpower.sigma-talenta.com,https://hospitality.sigma-talenta.com` |

Add local origins for staging/dev if needed (`http://localhost:3202,http://localhost:3000`).
The frontend talks to the API from its server (RSC/actions), so CORS mainly matters for
browser-direct calls (media previews if not proxied, future clients).

### Media storage (S3-compatible, e.g. Cloudflare R2)

| Variable | Notes |
| --- | --- |
| `STORAGE_ENDPOINT` | e.g. `https://<account>.r2.cloudflarestorage.com` |
| `STORAGE_ACCESS_KEY` | secret |
| `STORAGE_SECRET_KEY` | secret |
| `STORAGE_BUCKET` | bucket name |
| `STORAGE_REGION` | e.g. `auto` for R2, `ap-southeast-1` for S3 |
| `STORAGE_PUBLIC_URL` | public base URL for media files (bucket/CDN origin) |

If all storage vars are empty, uploads are written to `/app/uploads` inside the container.
In that case mount a persistent volume at `/app/uploads` (otherwise files disappear on
redeploy) and the frontend still loads them through the `/uploads/*` rewrite — no extra
env needed.

### Seeding (first deploy only)

| Variable | Value | Notes |
| --- | --- | --- |
| `SEED_DB` | `true` on the first boot, then `false` | `entry.sh` runs `db:seed:all` only when `true` |
| `ADMIN_EMAIL` | e.g. `admin-main@sigma-talenta.com` | Seeded PRODUCT_ADMIN account for MAIN |
| `ADMIN_PASSWORD` | `<strong password>` | **Mandatory** when `SEED_DB=true`; change it after first login |

Seeders are idempotent (`ON CONFLICT DO NOTHING`), but switching `SEED_DB=false` after the
first boot keeps deploys quiet. Needed seeders for this portal: products, users, professional
content, main-portal chapters + lead type, chapter services (MANPOWER/HOSPITALITY).

### Optional

| Variable | Notes |
| --- | --- |
| `DB_WAIT_VERBOSE` | `true` to see the pg driver error while `entry.sh` waits for the database |
| `DB_HOST` / `DB_PORT` / `DB_NAME` / `DB_USER` / `DB_PASSWORD` | Local development only; production uses `DATABASE_URL` |

### Dokploy settings
- Build: Dockerfile in repo root; `entry.sh` waits for Postgres, runs `sequelize-cli db:migrate`,
  optionally seeds, then starts `node dist/server.js`.
- Container port: `3000`; healthcheck: `GET /health`.
- Domain: `api.sigma-talenta.com`.
- Deploy `sigma-talenta-api` **before** building the frontend so the new endpoints
  (`/api/public/chapters`, `/api/public/services`, leads, admin) exist. The frontend now has
  a static fallback for division pages, so it still renders if the API is older/unavailable.

## 3. Deploy order (when you are ready)

1. Create a Postgres service in Dokploy; copy its internal `DATABASE_URL`.
2. Deploy `sigma-talenta-api` with the env above (`SEED_DB=true` on first boot). Confirm `/health` is 200.
3. Point `api.sigma-talenta.com` to the API container (TLS).
4. Build & deploy `sigma-talenta-web` with both `NEXT_PUBLIC_*` build args; point
   `sigma-talenta.com` to it.
5. Set `SEED_DB=false` on the API and redeploy when the seed ran successfully.
6. Smoke test: `/en`, `/id`, `/en/professional|manpower|hospitality`, `/robots.txt`, `/sitemap.xml`,
   an `/og?...` image, `/admin/login` (seeded admin), contact form → admin Leads inbox,
   legacy 301 redirects (`/about`, `/services`, `/privacy-policy`), custom 404, and `/uploads/...`
   if using local storage.

## 4. Notes about the API repo state

`sigma-talenta-api` currently has the chapters/leads/lead-types/media/admin work in its working
tree (not yet committed in that repo at the time of writing). Commit and deploy that API code
before relying on CMS-managed chapters/services/leads in production.

## 4. Clients & Team CMS rollout (no seed, uploads via R2)

Tables `clients` and `team_members` are created by two new migrations
(`20261223000001-create-clients`, `20261223000002-create-team-members`). There is **no seeder**:
the database starts empty and the public site keeps showing the legacy fallback (18 client logos
from `/public/clients/*`, 3 team members from `/public/team/*`) until the owner adds records in
`/admin/clients` and `/admin/team`. As soon as one ACTIVE row exists, the DB list replaces the
fallback for that section; deleting every ACTIVE row brings the fallback back.

Deploy order for this feature:

1. Deploy `sigma-talenta-api` (new routes `/api/admin/clients`, `/api/admin/team`,
   `/api/public/clients`, `/api/public/team`). `entry.sh` runs `sequelize-cli db:migrate` on boot —
   confirm the two migrations are applied (`SELECT name FROM "SequelizeMeta" WHERE name LIKE
   '20261223%'`). Do **not** run `db:seed:all` for this feature.
2. Make sure the R2 storage env is set on the API (`STORAGE_ENDPOINT`, `STORAGE_ACCESS_KEY`,
   `STORAGE_SECRET_KEY`, `STORAGE_BUCKET`, `STORAGE_REGION=auto`, `STORAGE_PUBLIC_URL`) and the
   bucket/CDN URL is publicly readable; uploaded client logos and team photos are stored there and
   served directly by `STORAGE_PUBLIC_URL`. Without those vars uploads fall back to local
   `/app/uploads` (needs a persistent volume).
3. Deploy `sigma-talenta-web` (admin Clients/Team pages + public fetching). Admin: Portal → Clients
   (SUPER_ADMIN sees all brands and can pick the owning brand; PRODUCT_ADMIN only manages clients
   of their own brand) and Portal → Team (SUPER_ADMIN only).
4. Smoke test: `/admin/clients` empty state → create one ACTIVE client with an uploaded logo →
   `/en` clients wall shows only the DB client (alt text includes the brand); mark it INACTIVE →
   it disappears; delete it → the 18 legacy logos return. Same loop for `/admin/team` on
   `/en/about` (3 legacy members return when the table is empty). Image URLs must start with
   `STORAGE_PUBLIC_URL` (R2) or `/uploads/...` (local fallback) and load with HTTP 200.
5. Rollback: reverting the FE deployment alone is safe (old hard-coded lists stay); the two tables
   are additive and can be left in place or dropped with `sequelize-cli db:migrate:undo` twice.
