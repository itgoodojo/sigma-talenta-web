# Clients & Team CMS — Rencana Implementasi (v2)

Tujuan: Clients di beranda dan Our Team di halaman About tidak lagi hard-coded di kode,
melainkan tersimpan di database backend (termasuk file gambarnya), bisa dikelola dari admin
`sigma-talenta-web`, dan setiap client tercatat brand pemiliknya — tetapi beranda tetap
menampilkan gabungan client aktif dari semua brand.

**Delta v2 (dari jawaban owner):** tidak ada seed otomatis clients/team; admin tiap brand
(PRODUCT_ADMIN) mengelola client milik brand-nya dari halaman admin yang sama; upload gambar
lewat media library yang tersimpan di bucket Cloudflare R2; selama DB masih kosong beranda/About
memakai fallback 18 logo & 3 team lama.

## Keputusan yang sudah dikunci

| # | Keputusan |
| --- | --- |
| 1 | Clients disimpan di DB (nama, logo hasil upload, brand pemilik, urutan, status) dan dikelola dari admin. |
| 2 | Setiap client tahu brand pemiliknya; admin bisa melihat & memfilter per brand. |
| 3 | Beranda tetap menampilkan client aktif dari **semua brand** dalam satu dinding logo (bukan per-brand). |
| 4 | Our Team di halaman About juga dipindah ke DB dan bisa diedit dari admin (foto ikut). |
| 5 | Istilah UI tetap "Clients" dan "Team"/"Our team" (bukan "division"). |
| 6 | **Tidak ada seed otomatis** untuk clients/team — owner belum yakin brand tiap client lama (jawaban Q1). |
| 7 | Client milik brand Manpower dikelola PRODUCT_ADMIN Manpower dari halaman admin-nya; PRODUCT_ADMIN hanya melihat & mengedit client brand-nya, SUPER_ADMIN semua brand (jawaban Q1). |
| 8 | Upload gambar di form memakai rekomendasi: upload file langsung ke media library, file disimpan di bucket **Cloudflare R2** lewat storage S3-compatible yang sudah ada (jawaban Q2). |

## Asumsi

| # | Asumsi | Alternatif yang ditolak |
| --- | --- | --- |
| A1 | "Brand pemilik" = produk yang sudah ada di API: `MAIN` (Group), `PROFESSIONAL`, `MANPOWER`, `HOSPITALITY`. Tidak ada baris client/team awal di DB; 18 logo & 3 team lama tetap di aset FE dan hanya dipakai sebagai fallback tampilan (lihat A7). | Seed 18 client ke MAIN — dihapus dari v1 (keputusan 6). |
| A2 | Upload gambar memakai media library yang sudah ada (`POST /api/admin/media`, multer 10 MB → `storage` S3-compatible → Cloudflare R2; env `STORAGE_ENDPOINT/ACCESS_KEY/SECRET_KEY/BUCKET/REGION=auto/PUBLIC_URL`). Form client/team punya field upload langsung; URL hasil upload (URL publik R2) disimpan di `logo_url` / `photo_url`. | Endpoint upload baru khusus clients/team — duplikasi storage & validasi. |
| A7 | Beranda & About memakai data DB kalau ada isinya; kalau API gagal **atau** daftar ACTIVE kosong, tampilkan fallback legacy (18 logo `/clients/*`, 3 team `/team/*`) supaya halaman tidak pernah kosong sebelum owner menambah data. Begitu ada ≥1 baris ACTIVE di DB, daftar DB menggantikan fallback sepenuhnya. | Menampilkan section kosong saat DB belum diisi — merusak halaman publik yang sekarang terisi. |
| A3 | Clients tetap satu dinding logo di beranda (tanpa tab/filter brand untuk publik). Brand dipakai untuk struktur admin dan payload API (`product: {code,name}`). | Filter/tab brand di beranda — tidak diminta, menambah UI. |
| A4 | Team adalah data level perusahaan (produk `MAIN`), hanya tampil di halaman About; tidak ada team per brand. | Team per brand — tidak diminta. |
| A5 | Urutan publik: `sort_order ASC, created_at ASC`; hanya `status = ACTIVE` yang tampil. | Urut abjad otomatis — menghilangkan kontrol urutan yang lazim di CMS. |
| A6 | Role team dua bahasa: `role_en` + `role_id` (dipakai `/en/about` dan `/id/about`, mengikuti `src/content/team.ts` sekarang). | Satu kolom role — konten ID jadi campur Inggris. |

## Pertanyaan terjawab

- **Q1 → Keputusan 6 & 7:** jangan seed otomatis; client milik brand di-edit oleh admin brand itu
  (PRODUCT_ADMIN brand) dari halaman admin-nya.
- **Q2 → Keputusan 8 / A2:** upload file di form via media library, disimpan di bucket Cloudflare R2.

Tidak ada pertanyaan terbuka.

## Peta permukaan

| Permukaan | Siapa | Login? | Perilaku |
| --- | --- | --- | --- |
| `/en`, `/id` — Clients wall | Publik | Tidak | SSR dari `GET /api/public/clients?limit=100` (X-Product MAIN) → semua brand, ACTIVE, urut `sort_order` |
| `/en/about`, `/id/about` — Our team | Publik | Tidak | SSR dari `GET /api/public/team?limit=100` (X-Product MAIN) |
| `/admin/clients`, `/new`, `/[id]` | SUPER_ADMIN (semua brand), PRODUCT_ADMIN (hanya client brand-nya sendiri — mis. admin Manpower mengedit client Manpower dari sini) | Ya | List (logo, nama, brand, urutan, status), filter brand, tambah/edit/hapus + upload logo |
| `/admin/team`, `/new`, `/[id]` | SUPER_ADMIN saja | Ya | List (foto, nama, role EN/ID, urutan, status), tambah/edit/hapus + upload foto |
| `/api/admin/clients*`, `/api/admin/team*` | auth + role + product scope | Ya | CRUD JSON, audit log |
| `/api/public/clients`, `/api/public/team` | Publik | Tidak | List ACTIVE saja; clients MAIN = gabungan semua produk |

## Kondisi sekarang (terverifikasi) → implikasi

| Fakta (file) | Implikasi |
| --- | --- |
| `src/components/sections/clients-wall.tsx` berisi array `CLIENTS` (18 logo `/clients/*.png`) | Props jadi `clients` dari server; array lama dipertahankan sebagai fallback saat API mati. |
| `src/content/team.ts` (`TEAM`, 3 orang, foto `/team/*.jpg`) dipakai `about/page.tsx` | Data pindah ke API; `TEAM` dipertahankan sebagai fallback. |
| `public/clients/` (18 file) + `public/team/` (3 file) | Seeder menunjuk path aset FE ini; upload baru menghasilkan URL media API (`/uploads/...` atau S3) dan `mediaUrl()` sudah menangani keduanya (`src/lib/media.ts`). |
| `next.config.ts` rewrite `/uploads/*` → `${NEXT_PUBLIC_API_URL}/uploads/*` + `remotePatterns` http localhost/https | Logo/foto hasil upload bisa dirender `<Image unoptimized>` tanpa konfigurasi baru. |
| BE: pola CRUD lengkap ada di `src/models/Chapter.ts`, `migrations/20261222100001-create-chapters.js`, `services/chapterService.ts`, `controllers/chapterController.ts`, `validators/chapter.ts`, `routes/admin|public/chapters.ts`, `utils/productScope.ts` (scope `single`/`all` + `resolveProductIdForCreate`), audit `recordEntityAudit` | Client/Team meniru pola ini persis (termasuk CHECK constraint status, index, audit). |
| BE: `middlewares/upload.ts` (multer memory, 10 MB) + `services/mediaService.ts` + `POST /api/admin/media`; validasi mimetype belum ketat | Reuse untuk upload; form membatasi accept PNG/JPG/WEBP (catatan risiko SVG). |
| BE: `routes/admin/products.ts` → `GET /api/admin/products` tersedia untuk SUPER_ADMIN & PRODUCT_ADMIN | Dropdown brand di form client (SUPER_ADMIN) ambil daftar produk dari endpoint ini. |
| BE: `tests/chapters.test.ts` + `tests/helpers.ts` (`superAdminToken`, `professionalAdminToken`, `MAIN_ID`) | Pola tes baru: auth, scope produk, public filter ACTIVE, urutan. |
| FE admin: `src/app/(admin)/admin/(protected)/chapters/*` + `src/actions/chapters.ts` + `components/admin/chapter-form.tsx`; helper `apiFetch/apiFetchList/apiUpload`, komponen `PageHeader`, `EmptyState`, `DeleteButton`, `SimplePagination`, `FormSection/Field`, `AdminFormShell` | Halaman & form Clients/Team memakai shell, komponen, dan pola action/revalidate yang sama. |
| FE admin sidebar (`app-sidebar.tsx`) saat ini: Portal → Brands; Inbox → Leads; Library → Media | Tambah Portal → Clients, Portal → Team (urutan: Brands, Clients, Team). |
| FE `src/lib/api.ts` `getPublicList` menandai cache tag dari segmen path (`/clients` → tag `clients`) | Action admin cukup `revalidateTag("clients")` / `revalidateTag("team")` + `revalidatePath` beranda/about. |
| BE `src/routes/index.ts` mount route per domain | Tambah 4 mount: `/admin/clients`, `/admin/team`, `/public/clients`, `/public/team`. |
| Admin stats (`statsService`) belum menghitung clients/team | Tidak diubah di rencana ini (di luar permintaan); dashboard tetap. |

## Skema database

### Tabel `clients` (migrasi `20261223000001-create-clients.js`)

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `id` | UUID | PK, default model `UUIDV4` |
| `product_id` | UUID | NOT NULL, FK `products(id)` ON UPDATE CASCADE ON DELETE CASCADE — brand pemilik |
| `name` | VARCHAR(150) | NOT NULL |
| `logo_url` | VARCHAR(500) | NOT NULL (URL publik R2 hasil upload `/uploads/...`/`https://...`, atau path fallback FE `/clients/x.png` bila diisi manual) |
| `sort_order` | INTEGER | NOT NULL DEFAULT 0 |
| `status` | VARCHAR(20) | NOT NULL DEFAULT 'ACTIVE', CHECK IN ('ACTIVE','INACTIVE') |
| `created_at` / `updated_at` | TIMESTAMP | NOT NULL DEFAULT NOW() |

Index: `clients_product_id_idx (product_id)`, `clients_status_idx (status)`,
`clients_product_name_unique (product_id, name)` unique. `down`: drop table.

### Tabel `team_members` (migrasi `20261223000002-create-team-members.js`)

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `id` | UUID | PK, default model `UUIDV4` |
| `product_id` | UUID | NOT NULL, FK `products(id)` CASCADE — selalu `MAIN` |
| `name` | VARCHAR(150) | NOT NULL |
| `role_en` | VARCHAR(150) | NOT NULL |
| `role_id` | VARCHAR(150) | NOT NULL |
| `photo_url` | VARCHAR(500) | NULL (tanpa foto → kartu inisial) |
| `sort_order` | INTEGER | NOT NULL DEFAULT 0 |
| `status` | VARCHAR(20) | NOT NULL DEFAULT 'ACTIVE', CHECK ('ACTIVE','INACTIVE') |
| `created_at` / `updated_at` | TIMESTAMP | NOT NULL DEFAULT NOW() |

Index: `team_members_product_id_idx`, `team_members_status_idx`. `down`: drop table.

## Matriks akses

| Aksi | Anonim | PRODUCT_ADMIN | SUPER_ADMIN |
| --- | --- | --- | --- |
| GET `/api/public/clients` (MAIN) | semua client ACTIVE semua brand | sama | sama |
| GET `/api/public/team` | team ACTIVE MAIN | sama | sama |
| GET `/api/admin/clients` | 401 | hanya produknya | semua (filter `productId`, `all=true`) |
| POST/PUT/DELETE client | 401 | produknya dipaksa miliknya (403 untuk id produk lain) | boleh pilih brand mana pun via `productId` |
| GET/POST/PUT/DELETE `/api/admin/team` | 401 | 403 (route dijaga `requireRole('SUPER_ADMIN')`) | penuh |

Field turunan server: `productId` client dari scope/`resolveProductIdForCreate` (PRODUCT_ADMIN tidak
bisa memalsukan), `status` & `sortOrder` default, `id`/timestamp dari server. Semua mutasi mencatat
audit `CREATE/UPDATE/DELETE` entity `Client` / `TeamMember` lewat `recordEntityAudit`.

## API

Admin (auth + `requireProductAccess`, JSON):

| Method + path | Body / query | Catatan |
| --- | --- | --- |
| `GET /api/admin/clients` | `page, limit, search, status, productId, all` | include `product {id,code,name}`, urut `sortOrder ASC, createdAt ASC` |
| `POST /api/admin/clients` | `{ name, logoUrl, productId?, sortOrder?, status? }` | 201; PRODUCT_ADMIN → productnya; duplikat nama per produk → 409 |
| `GET /api/admin/clients/:id` | — | 404/403 via scope |
| `PUT /api/admin/clients/:id` | partial body yang sama | — |
| `DELETE /api/admin/clients/:id` | — | 200 `null` |
| `GET /api/admin/team` | `page, limit, search, status, all` | SUPER_ADMIN |
| `POST /api/admin/team` | `{ name, roleEn, roleId, photoUrl?, sortOrder?, status? }` | productId di-resolve ke MAIN dari `X-Product: MAIN` / `scope.defaultProductId` |
| `GET/PUT/DELETE /api/admin/team/:id` | — | SUPER_ADMIN |

Publik (`resolveProduct` — wajib header `X-Product`):

| Method + path | Perilaku |
| --- | --- |
| `GET /api/public/clients?limit=100` | `X-Product: MAIN` → ACTIVE semua produk (tiap item sertakan `product {code,name}`); produk divisi → ACTIVE miliknya saja. Urut `sort_order ASC, created_at ASC`. |
| `GET /api/public/team?limit=100` | ACTIVE produk yang di-resolve (MAIN). Urut `sort_order ASC, created_at ASC`. |

Upload: tetap `POST /api/admin/media` (multipart `file`, opsional `productId`). Tidak ada endpoint
upload baru; FE action memanggil `apiUpload<Media>("/admin/media", formData)` lalu menyimpan
`url` hasilnya ke `logoUrl`/`photoUrl`. Batas form: PNG/JPG/WEBP, maks 2 MB (hint di UI).

## Frontend

Backend berubah (batch 1), lalu admin (batch 2), lalu halaman publik (batch 3).

**Admin**
- Nav (`components/admin/app-sidebar.tsx`): Portal → `Brands (/admin/chapters)`, `Clients
  (/admin/clients)`, `Team (/admin/team)`.
- `app/(admin)/admin/(protected)/clients/page.tsx` — tabel: thumbnail logo (kotak putih, `mediaUrl`),
  nama, brand (chip kode produk), urutan, status, aksi Edit/Delete; filter/search opsional lewat
  query; `SimplePagination`; `EmptyState` "No clients yet".
- `clients/new/page.tsx`, `clients/[id]/page.tsx` + `components/admin/client-form.tsx`:
  field Nama, Brand (select dari `GET /admin/products` untuk SUPER_ADMIN; PRODUCT_ADMIN read-only),
  Logo (preview + upload file via `ImageField` → action upload → URL tersimpan di hidden input;
  file opsional saat edit, wajib saat create), Status, Sort order.
- `team/...` serupa: Nama, Role (English), Role (Bahasa Indonesia), Foto (opsional), Status,
  Sort order; daftar hanya untuk SUPER_ADMIN.
- Actions `src/actions/clients.ts`, `src/actions/team.ts`: zod schema, `apiFetch`, revalidate
  `revalidatePath("/admin/clients"|"/admin/team"|"/admin"|"/en"|"/id"|"/en/about"|"/id/about")` +
  `revalidateTag("clients"|"team")`, redirect `?saved=1` / `?deleted=1`.
- Komponen baru `components/admin/image-field.tsx` (client): preview gambar, tombol upload file
  (memanggil server action `uploadImage(kind)` → `/admin/media`), input URL manual opsional.

**Publik**
- `src/lib/types.ts`: `Client` (`id, productId, name, logoUrl, product, sortOrder, status`),
  `TeamMember` (`id, name, roleEn, roleId, photoUrl, sortOrder, status`).
- `components/sections/clients-wall.tsx`: terima `clients` (bukan array konstan); pakai
  `mediaUrl(logoUrl)` + `<Image unoptimized>`; `alt` = nama + `"(brand)"`; kelas grid/tile tetap.
  Ekspor `FALLBACK_CLIENTS` = 18 logo lama untuk fallback.
- `[locale]/page.tsx`: `loadClients()` (`getPublicList<Client>("/clients?limit=100")`, catch →
  fallback) lalu `<ClientsWall clients={clients} label={clients.altLabel} />`.
- `[locale]/about/page.tsx`: `loadTeam()` serupa; foto via `mediaUrl`; tanpa foto → inisial nama
  dalam kotak `bg-paper`; `TEAM` di `content/team.ts` jadi `FALLBACK_TEAM`.
- Cache: `getPublicList` sudah memberi tag `clients`/`team`, jadi simpan dari admin langsung
  menyegarkan beranda/about.

## Seed konten

**Tidak ada seeder** untuk `clients` maupun `team_members` (keputusan 6). Database mulai kosong;
18 client + 3 team yang sekarang tampil tetap berasal dari fallback aset FE (`FALLBACK_CLIENTS` di
`clients-wall.tsx`, `FALLBACK_TEAM` di `content/team.ts`) sampai owner menambah/mengunggah data
lewat admin. Seeder v1 (`20261223000101-seed-clients.js`, `20261223000102-seed-team.js`) dihapus
dari rencana.

## Yang dihapus dari v1

- Asumsi A1 lama ("seed 18 client ke MAIN") dan seluruh seeder clients/team
  (`20261223000101-seed-clients.js`, `20261223000102-seed-team.js`) — diganti keputusan 6 (tanpa seed)
  dan A7 (fallback legacy saat DB kosong).
- Pertanyaan Q1/Q2 yang sudah dijawab dipindah ke "Pertanyaan terjawab".

## Batch & kriteria penerimaan

| Batch | Isi | Kriteria selesai | Stop for review |
| --- | --- | --- | --- |
| 1 | Backend: 2 migrasi, model (+`models/index.ts`), validator, service, controller, 4 route + mount, tes vitest — **tanpa seeder** | `db:migrate` up → down → up sukses; `npm test` lulus (tes baru: auth 401, PRODUCT_ADMIN hanya client brand-nya & 403 untuk brand lain, MAIN public clients = gabungan semua brand ACTIVE terurut, INACTIVE tersembunyi, team hanya SUPER_ADMIN); migrasi di DB lokal berhasil; curl lokal: `/api/public/clients` X-Product MAIN mengembalikan `[]` saat kosong lalu data setelah admin menambah (dites di tes/curl); `team_members` hanya MAIN | ya |
| 2 | Admin FE: nav, 6 halaman (2 list + 2 new + 2 edit), 2 form, `ImageField`, 2 file actions, tipe | SUPER_ADMIN bisa buat client + upload logo → muncul di list & API publik; edit brand/urutan/status; hapus; PRODUCT_ADMIN hanya lihat brand sendiri (form brand terkunci); team CRUD + foto; tsc 0 / lint 0 / build sukses; screenshot list+form | ya |
| 3 | Publik: Clients wall & About team dari API + fallback (A7), `mediaUrl`, tipe | Saat DB kosong, home tetap menampilkan 18 logo fallback & About 3 team fallback; setelah admin menambah ≥1 client ACTIVE, home menampilkan daftar DB dan fallback berhenti dipakai (hapus 1 client → kosong lagi → fallback balik); client INACTIVE tidak tampil; API dimatikan → fallback tetap render; light/dark + 390/1440 dicek; tanpa overflow/hydration error | ya |
| 4 | Dokumen: update status di plan ini + catatan deploy (migrasi prod, env storage R2, tanpa seed) | `Status pelaksanaan` terisi bukti terukur semua batch; ringkasan deploy (termasuk `STORAGE_PUBLIC_URL` R2) ditulis | ya |

## Verifikasi (perintah & bukti browser)

- BE: `NODE_ENV=development npm run db:migrate`, `npx vitest run tests/clients.test.ts tests/team.test.ts`,
  `npm run typecheck`, `npm test`; curl `-H 'X-Product: MAIN' /api/public/clients` (kosong `[]` di
  DB lokal sampai ditambah via admin), `X-Product: PROFESSIONAL`, `/api/public/team`; upload uji
  `POST /api/admin/media` memastikan URL publik R2 (atau LocalStorage `/uploads` bila env R2 kosong).
- FE: `npx tsc --noEmit -p tsconfig.json`, `npm run lint`, `npm run build`; login super admin (token
  sesi) → list kosong dulu (empty state); create client + upload logo → tampil di list; login
  PRODUCT_ADMIN Manpower → hanya client Manpower yang terlihat, brand terkunci; halaman `/en` &
  `/en/about` dicek di 1440 dan 390, light + dark; bandingkan jumlah tile & `src` gambar (fallback
  vs DB); matikan API (stop sementara) → fallback tetap tampil; `curl` HTML beranda memuat logo dari
  DB setelah diisi.

## Status pelaksanaan

| Batch | Status | Bukti |
| --- | --- | --- |
| 1 — Backend | **selesai** | Migrasi `20261223000001-create-clients` + `20261223000002-create-team-members` up → undo ×2 → up sukses di DB lokal (clients 0, team_members 0 — tanpa seed). `npm run typecheck` 0 error; `npm test` 13 file / 67 tes lulus (termasuk `tests/clients.test.ts` + `tests/team.test.ts`, 8 tes baru: auth 401, PUBLIC MAIN agregasi semua brand ACTIVE terurut, INACTIVE tersembunyi, list PROFESSIONAL hanya miliknya, PRODUCT_ADMIN 403 lintas brand + create dipaksa PRO_ID, duplikat 409, validasi 400, team hanya SUPER_ADMIN). QA live localhost:3000: `/api/public/clients` MAIN kosong → 0; setelah dibuat 3 client (MAIN ACTIVE, PROFESSIONAL ACTIVE, MAIN INACTIVE) → MAIN mengembalikan 2 (QA Client Pro, QA Client Group; hidden tidak ada; codes PROFESSIONAL,MAIN; urut sortOrder), PROFESSIONAL hanya QA Client Pro; login admin-professional → baca client MAIN 403, create dengan body productId MAIN tetap tersimpan PRO_ID (201), `/api/admin/team` 403; team create/update/public OK (public hanya QA Team One/Founding Partner); audit_logs entity Client 5, TeamMember 3; upload `POST /api/admin/media` 201 → `/uploads/.../qa.png` lalu GET 200 image/png (lokal memakai LocalStorage karena `STORAGE_*` di `.env` lokal kosong; dengan `STORAGE_*` R2 terisi otomatis ke bucket Cloudflare R2 via S3Storage, tanpa perubahan kode); cleanup → clients 0, team 0. |
| 2 — Admin FE | **selesai** | Nav sidebar: Portal → Brands, Clients, Team (Team hanya SUPER_ADMIN). Halaman `/admin/clients` (list + filter brand + empty state), `/admin/clients/new`, `/admin/clients/[id]`, `/admin/team` (+ new/edit), `ImageField` (upload via server action `uploadLibraryFile` → `/api/admin/media`), actions `clients.ts`/`team.ts` dengan zod + revalidatePath + revalidateTag, tipe `Client`/`TeamMember`, topbar title. Verifikasi browser (next dev 3001, login token sesi): super admin buat client "QA Manpower Client" brand Manpower sambil upload `qa_logo.png` (hidden logoUrl terisi `/uploads/.../qa_logo.png`, preview tampil) → redirect `?saved=1`, row muncul "QA Manpower Client · Sigma Manpower · 03 · ACTIVE"; edit → "QA Manpower Edited", sort 01; buat team "QA Team Member" + upload `qa_photo.png` → row muncul (role EN/ID benar); hapus via dialog Delete → banner "Client deleted." / "Team member deleted." dan empty state kembali. Login PRODUCT_ADMIN Manpower: `/admin/clients` hanya 1 row milik Manpower, sidebar tanpa Team, `/admin/clients/new` brand read-only "Sigma Talenta Manpower" (tanpa select), `/admin/team` 404. Upload diproksi `/uploads/*` lewat FE → 200 image/png. tsc 0 error, lint 0 warning, `npm run build` sukses. Data & file QA sudah dihapus (clients 0, team_members 0, media QA dihapus via API). |
| 3 — Publik | **selesai** | `content/clients.ts` (fallback 18 logo + tipe `ClientTile`), `content/team.ts` (`FALLBACK_TEAM` + `TeamMemberTile`), `ClientsWall` menerima `clients` + `mediaUrl` + `<Image unoptimized>` + alt berisi nama brand, `about/page.tsx` memuat team dari API (`roleEn`/`roleId`, foto via `mediaUrl`, fallback inisial bila tanpa foto), loader fallback A7 di home/about. Verifikasi build produksi (`next start -p 3201`): DB kosong → home 18 tile fallback (`/clients/artotel.png` … `/clients/waterboom-bali.png`), About 3 team fallback; tambah client ACTIVE via admin UI (upload `qa_logo.png`) → home langsung 1 tile dari DB (`/uploads/.../qa_logo.png`, alt "QA Public Client — Sigma Talenta Manpower") — revalidateTag bekerja tanpa restart; tambah client INACTIVE → tetap 1 tile (hidden tidak tampil); tambah team via admin UI (upload `qa_photo.png`) → About langsung 1 member dari DB (`/uploads/.../qa_photo.png`); hapus ketiganya via admin UI → home kembali 18 fallback, About kembali 3 fallback. Cek visual desktop/mobile (390) + dark; tsc 0, lint 0, build sukses. Data & media QA dihapus (clients 0, team 0, media 0). |
| 4 — Dokumen | **selesai** | `docs/DEPLOY-ENV.md` bagian 4 "Clients & Team CMS rollout (no seed, uploads via R2)" ditambahkan: urutan deploy (API + migrasi tanpa seed → cek env R2/`STORAGE_PUBLIC_URL` → FE), smoke test loop (client ACTIVE/INACTIVE/delete + fallback 18 logo, team About + fallback 3), dan rollback. Semua batch 1–4 selesai; tidak ada perubahan kode di batch ini. |

## Risiko

| Risiko | Mitigasi |
| --- | --- |
| Produksi masih API lama (tanpa migrasi clients/team) | FE punya fallback statis (18 logo & 3 team) sehingga situs tetap utuh; deploy BE + `db:migrate` dulu (tanpa seed) sebelum FE dipakai penuh. |
| Upload sembarang tipe di media library (validasi mimetype longgar, termasuk SVG) | Form membatasi `accept` PNG/JPG/WEBP + validasi ukuran 2 MB di action; validator URL menolak nilai kosong untuk logo; untuk foto boleh kosong. Pengetatan media global di luar scope. |
| Logo client beda rasio/background → tile berantakan | Container tile tetap (h-20, `object-contain`, `max-h-10`, background putih), rekomendasi PNG transparan di hint form. |
| DB kosong setelah rilis (tanpa seed) | Fallback legacy 18 logo / 3 team (A7) tetap tampil sampai owner menambah data dari admin; begitu ada data ACTIVE, DB menggantikan fallback. |
| Upload R2 tidak bisa diakses publik | Pastikan bucket R2 public (r2.dev/custom domain) dan `STORAGE_PUBLIC_URL` diisi; tanpa itu `S3Storage.getUrl` mengembalikan URL endpoint/bucket yang bisa privat — cek saat batch 1/2 dengan satu upload uji. |
| Hapus client yang logonya dipakai brand lain | Client adalah entitas sendiri; tidak ada relasi ke media library selain URL string (file media tetap ada, bisa dihapus terpisah). |
