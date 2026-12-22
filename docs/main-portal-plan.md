# Sigma Talenta — Situs Induk (Main Portal) — Implementation Plan v2

Tanggal: 2026-12-22 (revisi v2 setelah keputusan D1–D3 dijawab)
Repo: `~/Documents/2026/dev/sigma/sigma-talenta-web` (branch `main`, belum ada commit)
Stack: Next.js 16 (App Router) + React 19 + Tailwind v4 + shadcn/ui, TypeScript, `output: "standalone"`
Backend: `~/Documents/2026/dev/sigma/sigma-talenta-api` (Express + Sequelize + Postgres), produk `MAIN`

Tujuan: membangun ulang `sigma-talenta.com` sebagai **pintu masuk grup** (bukan situs layanan lengkap)
yang membuka tiga bab — Professional, Manpower, Hospitality — masing-masing dengan situs sendiri di
subdomain, semuanya membaca dari **satu backend** `api.sigma-talenta.com`.

Perubahan v1 → v2:
- D1 dijawab **A**: tiap bab punya halaman ringkas di induk, ditambah **ringkasan terstruktur** per bab.
- D2 dijawab **A**: form kontak nyata + modul `leads` di BE.
- D3 dijawab **B**: **CMS admin untuk MAIN** (bukan konten di kode). Konsekuensinya BE mendapat entitas
  `chapters` (baru) dan FE induk mendapat `/admin`, sehingga urutan batch berubah (BE dulu sebelum beranda).
- Opsi yang ditolak (B untuk D1/D2, A untuk D3) dihapus dari dokumen ini.

---

## 1. Keputusan yang sudah terkunci

| # | Keputusan |
|---|---|
| K1 | Situs induk hanya "pintu": identitas grup + 3 bab, bukan salinan penuh isi tiap bab. |
| K2 | Tiga bab dengan subdomain masing-masing: `professional.sigma-talenta.com`, `manpower.sigma-talenta.com`, `hospitality.sigma-talenta.com`. Situs tiap bab dikerjakan terpisah (Professional sudah ada di repo `professional-web`). |
| K3 | Backend menyatu satu: satu API, satu database, isolasi data per produk lewat `X-Product` (`MAIN`, `PROFESSIONAL`, `MANPOWER`, `HOSPITALITY`). |
| K4 | Frontend induk memakai Next.js di repo `sigma-talenta-web`. |
| K5 | Plan ditulis dan disetujui dulu sebelum implementasi; eksekusi bertahap dengan review per batch. |
| K6 | **(Jawaban 1 = A)** Tiap bab punya halaman ringkas di induk (`/en/professional`, `/en/manpower`, `/en/hospitality`) dan **wajib memuat ringkasan terstruktur** agar grup terlihat terstruktur dan perusahaan besar — bukan sekadar kartu + tautan. Struktur ringkasan ada di §5.1. |
| K7 | **(Jawaban 2 = A)** Form kontak di situs induk adalah form sungguhan: `POST /api/public/leads` + inbox admin. Modul `leads` dibangun di BE mengikuti `professional-web/docs/BE-LEADS-SPEC.md`. |
| K8 | **(Jawaban 3 = B)** Konten situs induk dikelola lewat **CMS admin** di aplikasi induk (`/admin`), produk `MAIN`. CMS tahap 1 mencakup: **Chapters, Leads, Media, Dashboard** (§7). Bukan konten di kode. |

## 2. Asumsi (dipakai bila tidak dikoreksi)

| # | Asumsi | Alternatif yang ditolak | Batch terkait |
|---|---|---|---|
| A1 | **Bilingual EN/ID** untuk UI dan copy statis, locale prefix (`/en`, `/id`), default `en`, redirect dari `/` sesuai cookie/Accept-Language — sama seperti `professional-web`. Konten dari CMS (chapters, layanan) satu bahasa (Inggris), mengikuti skema BE yang ada (A10). | English-only seperti situs lama. | 1, 3–7 |
| A2 | **Konten Hospitality belum ada di situs lama.** Copy awal ditulis sebagai draft dari posisi bab dan wajib direview; daftar layanan menunggu CMS `HOSPITALITY` diisi. | Membiarkan halaman kosong. | 2, 4, 6 |
| A3 | **Testimoni lama tidak dimigrasi** — isinya lorem ipsum placeholder ("Aptent mus quisque porttitor…"). Diganti logo klien + poin faktual. | Menampilkan testimoni palsu. | 3 |
| A4 | **Kontak grup** memakai set yang sudah dipakai `professional-web`: `solutions@sigma-talenta.com`, `0817-7080-9009`; alamat legacy `Jl. Bintaro Raya No.8, Kebayoran Lama, Jakarta Selatan 12240`. Data legacy lain (`hr.services.manager@sigma-talenta.com`, `+62 813 9905 4250`) dicatat untuk dikonfirmasi. | Menampilkan dua set kontak berbeda di header dan kontak. | 4 |
| A5 | **Halaman legal**: `privacy-policy` ditulis ulang singkat dan akurat (tetap statis di kode — bukan konten CMS). `terms-conditions` lama **kosong**, jadi belum dibuat sampai teks resmi tersedia; link footer disembunyikan dan URL lama dialihkan. | Menyalin teks "Suggested text" bawaan WordPress. | 4, 7 |
| A6 | **Job board lama tidak dibawa ke induk**: `/jobs-listing`, `/user-login`, `/user-dashboard`, portal candidate/employer adalah fungsi rekrutmen (ranah Manpower), bukan portal grup. | Memigrasikan login kandidat/employer ke induk. | 7 |
| A7 | **Desain light-first**, token keluarga navy/brass/kertas dari `professional-web`, aksen per bab (Professional = brass, Manpower = steel blue, Hospitality = terracotta). Heading font sama (Mona) + Inter body. Tanpa badge dekoratif, tanpa ilustrasi stok bergaya AI. | Dark mode penuh di phase 1. | 1, 3–5 |
| A8 | Beranda dan halaman bab di-render dari **BE** (`chapters` + `services` per produk) dengan ISR 60 detik dan tag cache; copy statis (hero, nav, about, legal) dari dictionary i18n. | Render dinamis per request. | 1, 3–5 |
| A9 | CMS MAIN tahap 1 **tidak** membangun modul articles, faqs, industries, pages: induk tidak menampilkannya dan blog lama hanya berisi "hello world". Layanan tiap bab tetap dikelola di CMS produk masing-masing (`professional-web` untuk PROFESSIONAL). | Menyalin semua layar admin `professional-web` termasuk yang tanpa permukaan publik. | 5 |
| A10 | Konten CMS (chapters/layanan) berbahasa Inggris satu bahasa karena tabel BE yang ada belum punya kolom per-locale; label UI & copy statis tetap bilingual. | Menambah kolom terjemahan di BE (migrasi tambahan). | 2–6 |

## 3. Kondisi saat ini (terverifikasi) → implikasi

| Fakta terverifikasi | Sumber | Implikasi |
|---|---|---|
| `sigma-talenta.com` adalah WordPress (Yoast, Elementor) + job board (sitemap candidate/employer). | `sitemap_index.xml`, HTML beranda | Konten diambil sebagai bahan migrasi; job board tidak dibawa (A6). |
| Backend sudah multi-produk: `products` berisi `MAIN` (domain `sigma-talenta.com`), `PROFESSIONAL`, `MANPOWER`, `HOSPITALITY`. | `sigma-talenta-api/seeders/20260909000101-seed-products.js` | **Tidak perlu produk/DB baru.** Cukup `X-Product: MAIN` di FE. |
| Akun admin untuk MAIN **sudah di-seed**: `admin-main@sigma-talenta.com` (PRODUCT_ADMIN, produk MAIN), plus `super@sigma-talenta.com`; password dari `ADMIN_PASSWORD` (dev: `Password123!`). | `sigma-talenta-api/seeders/20260909000102-seed-users.js` | CMS induk bisa login tanpa seeder user baru; jangan pakai kredensial asli di browser QA (skill: buat akun uji di DB QA). |
| Route publik BE: `/api/public/{articles,pages,faqs,services,industries}`; admin: `/api/admin/*`; auth JWT; CORS dari env `CORS_ORIGINS`. | `sigma-talenta-api/src/routes/index.ts`, `src/app.ts` | Induk bisa langsung menarik layanan per bab (`services`, `X-Product: <kode bab>`). `https://sigma-talenta.com` harus masuk `CORS_ORIGINS`. |
| Belum ada model/route `leads` di BE; belum ada entitas `chapters` (bab). Spesifikasi `leads` lengkap sudah ada (tanpa notifikasi email). | `src/models`, `src/routes`, `professional-web/docs/BE-LEADS-SPEC.md` | Batch 2 menambah 3 tabel (`chapters`, `lead_types`, `leads`) + route/validator/test; bukan desain baru. |
| BE punya test vitest (`auth`, `authorization`, `cms`, `articles`, `security`) dan konvensi migrasi `YYYYMMDDHHMMSS-create-*.js`. | `sigma-talenta-api/tests/`, `migrations/` | Batch 2 menambah test isolasi produk untuk chapters/leads + migrasi berpasangan up/down. |
| Konten produk selain `PROFESSIONAL` belum di-seed (seeder konten hanya professional). | `sigma-talenta-api/seeders/` | Halaman bab wajib punya empty state; pengisian layanan MANPOWER/HOSPITALITY = batch 6. |
| `professional-web` sudah punya pola yang bisa diikuti: i18n en/id + `proxy.ts`, `RootShell`, `site-header/footer`, `lib/api.ts` (`getPublic` tag + revalidate 60), token navy/brass/kertas, admin shell (`(protected)/layout`, sidebar, form controls, media upload, login split-panel), Dockerfile standalone + `entrypoint.sh`, port QA BE 4100 / FE 3201. | `professional-web/src/**`, `Dockerfile`, `docs/PLAN-FE.md`, `docs/BE-LEADS-SPEC.md` | Scaffold, admin shell, form controls, dan konvensi disalin dari sana; tidak ada pola kedua. |
| Situs lama: 6 halaman konten (`/`, `/about`, `/services`, `/contact`, `/testimonials`, `/privacy-policy`), 1 halaman kosong (`/terms-conditions`), 3 halaman job board; post-sitemap hanya `/blog/` + `hello-world`. | crawl `sigma-talenta.com` | Peta redirect 301 di batch 7; tidak ada artikel lama yang perlu dimigrasi (A9). |
| Isi situs lama adalah copy **satu perusahaan manpower** ("Sigma Manpower Services (SIGMA)"), 9 layanan (Payroll, HR Operation, Manpower, EOR, Engineering Technical, Housekeeping, Security, Cleaning). | crawl `/`, `/services` | Copy ditulis ulang untuk posisi grup 3 bab; 8 layanan lama menjadi bahan bab Manpower, pembagian Manpower vs Hospitality perlu keputusan pemilik bisnis (Risks). |
| Tim (4 orang): Morizio Runtuwene (Managing Partner), Rekke Juwita (Director of Learning), Farha Safira (Finance, Accounting & Tax), Fitriyanti Wahab (HR Services Manager). | crawl `/about` | Dipakai di halaman About (foto diambil ulang dari situs lama). |
| 29 logo klien tersedia di `/wp-content/uploads/...` (Artotel, Clove, GoTo, Harris, Milestone Pacific Hotel Group, Taman Safari, Trifita Mining, Bussan Auto Finance, dll.). | crawl beranda & `page-sitemap.xml` | Aset disalin ke `public/clients/`; logo diseleksi & direview kualitasnya. |
| Situs lama TIDAK punya konten Hospitality; testimoni lorem ipsum; T&C kosong; privacy policy = boilerplate WordPress. | crawl `/testimonials`, `/terms-conditions`, `/privacy-policy` | A2, A3, A5. |
| Repo `sigma-talenta-web` kosong (hanya `.git`, remote `itgoodojo/sigma-talenta-web`). | `git log` | Scaffold dari nol di batch 1. |

## 4. Peta permukaan (surface map)

| Route | Isi | Auth | Sumber data |
|---|---|---|---|
| `/` | Redirect ke `/{locale}` | – | – |
| `/en`, `/id` | Beranda: hero grup, 3 bab, "Why Sigma", klien, CTA | – | `GET /api/public/chapters` (X-Product MAIN) + konten kode |
| `/en/professional`, `/en/manpower`, `/en/hospitality` | Halaman bab dengan ringkasan terstruktur (§5.1) | – | `GET /api/public/chapters/:slug` + `GET /api/public/services?limit=50` dengan `X-Product: <product_code>` bab |
| `/en/about` | Tentang grup, nilai, tim | – | konten kode |
| `/en/contact` | Alamat, telepon, email, form kontak | – | konten kode + `POST /api/public/leads` |
| `/en/privacy-policy` | Kebijakan privasi | – | konten kode |
| Redirect 301 | `/about` → `/en/about`, `/contact` → `/en/contact`, `/services` → `/en/manpower`, `/privacy-policy` → `/en/privacy-policy`, `/testimonials` → `/en#clients`, `/terms-conditions` → `/en` (sementara), `/blog*` → `/en` (sementara) | – | `next.config.ts` / `proxy.ts` |
| `/admin/login` | Login admin (split-panel, pola `professional-web`) | – | `POST /api/auth/login` |
| `/admin` | Dashboard: jumlah bab aktif, lead baru, media terbaru | JWT cookie | `/api/admin/*` |
| `/admin/chapters`, `/new`, `/[id]` | CRUD bab + urutan + status | JWT cookie | `/api/admin/chapters` |
| `/admin/leads`, `/[id]` | Inbox lead: filter status, detail, catatan, hapus | JWT cookie | `/api/admin/leads` |
| `/admin/media` | Pustaka media: upload/list/hapus | JWT cookie | `/api/admin/media` |

Admin adalah tool internal berbahasa Inggris (sama seperti `professional-web`). Tabel `chapters` dan `leads` dicakup `requireProductAccess`; `PRODUCT_ADMIN` MAIN hanya melihat data MAIN, `SUPER_ADMIN` lintas produk dengan `X-Product`/`productId`.

## 5. Desain halaman

### 5.1 Ringkasan terstruktur tiap bab (K6)

Halaman bab disusun sebagai lembar ringkas yang konsisten untuk ketiga bab — supaya terbaca sebagai
satu grup yang tertata, bukan halaman promosi lepas:

1. **Kepala bab**: breadcrumb, penanda `Bab 01 / 03`, H1 nama bab, tagline satu baris.
2. **Strip fakta** (4 sel, dari CMS + hitungan): Fokus utama · Situs bab (`professional.sigma-talenta.com`) · Jumlah layanan (dari CMS bab) · Kontak grup.
3. **Ringkasan eksekutif**: paragraf `summary` + 3–4 poin `highlights` (dari CMS `chapters`).
4. **Lingkup layanan**: grid layanan dari `GET /api/public/services` dengan `X-Product: <product_code>` (nama + `shortDescription`), tombol "Lihat semua layanan di situs bab →". Kosong → empty state rapi, bukan bagian hilang.
5. **CTA band**: tombol ke subdomain bab (`subdomainUrl`) + tautan kontak grup.

Kartu bab di beranda menampilkan nama, tagline, 3 highlight pertama, dan tautan ke halaman bab (bukan langsung keluar), sesuai K6. Data kartu dan halaman berasal dari entitas `chapters` yang sama, sehingga tambah/ubah urutan bab cukup di CMS.

### 5.2 Arah visual

Konsep: **"Gedung grup dengan tiga pintu"** — editorial corporate, tenang, mahal, tanpa ornamen AI-slop.

- Palet: latar kertas `#FAF7F1` / putih, tinta navy `#0B1B33`, brass `#956C03`; aksen bab: Professional brass, Manpower steel blue, Hospitality terracotta. Semua pasangan teks diverifikasi WCAG AA.
- Hero: headline besar rata kiri + pernyataan posisi grup; di kanan tiga panel bab bertumpuk (01/02/03) sebagai navigasi utama — bukan tiga kartu generik berikon emoji.
- Tipografi: heading Mona (sama dengan Professional), body Inter; angka bagian besar (01–03) sebagai penanda bab.
- Latar: grid halus + garis pemisah tipografis; animasi terbatas CSS (hover lift, reveal), menghormati `prefers-reduced-motion`.
- Header/footer mengikuti `professional-web` (logo + navigasi Bab / Tentang / Kontak + CTA kontak), tanpa badge dekoratif.
- Aset: logo Sigma dari situs lama dirapikan, logo klien monokrom, foto tim dari situs lama, gambar OG buatan sendiri.
- Light-first; dark mode tidak dikerjakan di phase 1 (A7).

## 6. Backend (satu BE, satu DB)

Produk `MAIN` dan akun `admin-main` sudah ada. Yang ditambah di batch 2:

### 6.1 Tabel `chapters` (baru, product-scoped)

| Kolom | Tipe | Null | Catatan |
|---|---|---|---|
| `id` | UUID | no | PK, v4 dari aplikasi |
| `product_id` | UUID | no | FK → `products.id`, ON DELETE CASCADE (scope MAIN) |
| `name` | VARCHAR | no | mis. "Sigma Talenta Professional" |
| `slug` | VARCHAR | no | unik per produk: `UNIQUE(product_id, slug)` |
| `tagline` | VARCHAR | yes | satu baris |
| `summary` | TEXT | yes | paragraf ringkasan eksekutif |
| `highlights` | JSONB | yes | array string, 3–4 poin ringkasan |
| `subdomain_url` | VARCHAR | yes | `https://professional.sigma-talenta.com` |
| `product_code` | VARCHAR | yes | `PROFESSIONAL` / `MANPOWER` / `HOSPITALITY`; dipakai FE untuk `X-Product` saat menarik layanan |
| `accent` | VARCHAR(20) | no | `brass` \| `steel` \| `terracotta` (CHECK), default `brass` |
| `image` | VARCHAR | yes | URL media |
| `sort_order` | INTEGER | no | default 0 |
| `status` | VARCHAR(20) | no | `ACTIVE` \| `INACTIVE` (CHECK), default `ACTIVE` |
| `created_at`, `updated_at` | DATE | no | |

- Public: `GET /api/public/chapters` (ACTIVE, urut `sort_order`), `GET /api/public/chapters/:slug` (aktif; 404 `RESOURCE_NOT_FOUND`).
- Admin: `GET/POST /api/admin/chapters`, `GET/PATCH/DELETE /api/admin/chapters/:id` (validasi zod, scope produk, audit log).
- `down`: drop table.

### 6.2 Tabel `lead_types` + `leads` (baru, mengikuti `BE-LEADS-SPEC.md`)

- `lead_types`: `id`, `product_id`, `code` (unik per produk), `name`, `description`, `field_schema` JSONB, `sort_order`, `status` (`ACTIVE`/`INACTIVE`), timestamps.
- `leads`: `id`, `product_id`, `lead_type_id` (FK), field bersama (`name`, `email`, `phone`, `whatsapp`, `company`… sesuai spec §4.3), `details` JSONB (divalidasi terhadap `field_schema`), `status` (`NEW`/`CONTACTED`/`QUALIFIED`/`CLOSED`/`SPAM`, CHECK), `note`, timestamps, index sesuai spec §5.2.
- Public: `POST /api/public/leads` (validasi `field_schema`, honeypot, rate limit), `GET /api/public/lead-types`.
- Admin: `GET/PATCH/DELETE /api/admin/leads`, CRUD `/api/admin/lead-types`.
- Seeder tipe lead `GENERAL_CONTACT` untuk MAIN dengan field: `company` (text), `interest` (select: General / Professional / Manpower / Hospitality), `message` (textarea, wajib).

### 6.3 Seed konten MAIN (seeder baru, idempotent)

3 bab untuk MAIN (copy final ditinjau di batch 4; baris ini yang di-seed):

| urut | slug | name | tagline | highlights | product_code | accent |
|---|---|---|---|---|---|---|
| 1 | `professional` | Sigma Talenta Professional | Back office yang dikelola end-to-end. | Pajak & kepatuhan bulanan · Akuntansi & pembukuan · Manajemen keuangan & payroll | PROFESSIONAL | brass |
| 2 | `manpower` | Sigma Talenta Manpower | Tenaga kerja yang dikelola, bukan sekadar disediakan. | Payroll & HR operations outsourcing · Manpower outsourcing & EOR · Engineering technical, housekeeping, security, cleaning | MANPOWER | steel |
| 3 | `hospitality` | Sigma Talenta Hospitality | Orang yang tepat untuk setiap titik layanan. | Tenaga kerja hotel & F&B · Housekeeping & layanan tamu · Pelatihan & supervisi (draft, review A2) | HOSPITALITY | terracotta |

`subdomain_url`: `https://<slug>.sigma-talenta.com`.

### 6.4 Lain-lain

- **Konten bab**: layanan per bab tetap dikelola di CMS produk masing-masing (batch 6 mengisi MANPOWER + HOSPITALITY).
- **SEO**: metadata/JSON-LD di kode per locale (tidak bergantung `pages` BE).
- **CORS**: tambahkan `https://sigma-talenta.com` (dan `www` bila dipakai) ke `CORS_ORIGINS` di Dokploy.

## 7. CMS admin MAIN (FE)

Disalin dari shell admin `professional-web` (login split-panel, sidebar shadcn, `AdminTopbarTitle`, `ThemeToggle`, `admin-form-shell`, `form-controls`, `status-badge`, `delete-button`, `media-upload`), `X-Product: MAIN`.

| Modul | Isi | Catatan |
|---|---|---|
| Dashboard | Jumlah bab aktif, lead `NEW`, media terbaru | ringkas |
| Chapters | List (urut, status, aksen), New/Edit: **Dasar** (name, slug, tagline, status) · **Ringkasan** (summary, highlights repeater, accent) · **Tautan & media** (subdomain_url, product_code, image, sort_order) | form terstruktur seperti form Article di `professional-web` |
| Leads | List dengan filter status + cari, halaman detail: data pemohon, minat bab, pesan, ubah status + catatan, hapus | status pills memakai `status-badge` |
| Media | Upload (multipart `file`), list, hapus | untuk gambar bab |

Tidak dibangun di phase 1: articles, faqs, industries, pages, services untuk MAIN (A9). Copy statis (hero, nav, about, legal) tetap di dictionary i18n.

Server actions mengikuti pola `professional-web`: zod → `apiFetch` → `revalidatePath("/admin/...")` → `revalidateTag(tag, { expire: 0 })` → redirect ke list.

## 8. Batch eksekusi

Setiap batch berhenti untuk review ("lanjutkan") sebelum batch berikutnya.

| Batch | Isi | Kriteria selesai | Review stop |
|---|---|---|---|
| 1 | **Scaffold & fondasi FE**: init Next 16 + Tailwind v4 + shadcn; `output: "standalone"`; `Dockerfile` + `entrypoint.sh` (pola `professional-web`); i18n en/id + `proxy.ts` (redirect locale + peta 301); `RootShell`, header, footer, token; `lib/api.ts` dengan `X-Product: MAIN`; halaman placeholder semua route. | `npm run build` sukses; `npx tsc --noEmit` bersih; `npm run lint` 0 error; server di port 3202: `/` → `/en`, `/en` & `/id` 200, tidak ada overflow horizontal di 390/1440. | ya |
| 2 | **BE: `chapters` + `leads`**: migrasi berpasangan (`create-chapters`, `create-lead-types`, `create-leads`), model, service, controller, validator, route public/admin, test vitest, seeder 3 bab MAIN + tipe lead `GENERAL_CONTACT`. | Di DB QA: migrate → undo → migrate lolos; `GET /api/public/chapters` (X-Product MAIN) mengembalikan 3 bab urut; `GET /api/public/chapters/professional` 200 & slug tak dikenal 404; admin MAIN bisa CRUD chapter, admin lain/anon ditolak (401/403); `POST /api/public/leads` 201, payload salah 400, hitungan DB bertambah; `npm test` lolos. | ya |
| 3 | **Beranda final**: hero, 3 bab dari `GET /api/public/chapters`, "Why Sigma", klien (logo terpilih), CTA; copy ditulis ulang; aset masuk `public/`. | `/en` & `/id` 200; tiga bab tampil dari API (urutan 01–03); screenshot 1440 & 390 direview; kontras AA; tiap kartu membuka halaman bab; tanpa teks placeholder. | ya (review visual) |
| 4 | **Halaman bab + About + Contact + Privacy**: 3 halaman bab dengan ringkasan terstruktur §5.1 (fakta, ringkasan, highlight, layanan via `X-Product` bab, CTA subdomain); About (tim, nilai); Contact (form → `POST /api/public/leads`, zod, honeypot, pesan sukses/gagal); Privacy. | Semua route 200 di en/id; layanan tampil untuk PROFESSIONAL, empty state rapi untuk MANPOWER/HOSPITALITY; data chapter dari API; submit form benar-benar menambah baris `leads` di DB; tombol subdomain benar; `tsc`/`lint`/`build` bersih. | ya |
| 5 | **CMS admin MAIN**: `/admin/login`, protected shell, dashboard, chapters CRUD, leads inbox, media. | Login `admin-main` (akun uji DB QA) masuk; tanpa cookie → redirect login; buat/ubah/urutkan/nonaktifkan bab tampil di situs publik (revalidate); lead dari form kontak tampil di inbox dan status/catatan bisa diubah; upload media tersimpan; `tsc`/`lint`/`build` bersih. | ya |
| 6 | **Isi CMS bab**: layanan MANPOWER (8 layanan legacy yang memang manpower) dan HOSPITALITY (sesuai data user) diisi lewat CMS/seeder; cek halaman bab induk. | `GET /api/public/services` dengan `X-Product: MANPOWER` dan `HOSPITALITY` mengembalikan item; halaman bab menampilkan item tersebut; `PROFESSIONAL` tidak berubah. | ya |
| 7 | **SEO, deploy, smoke**: metadata/OG per halaman, JSON-LD `Organization` + `subOrganization` (3 subdomain), sitemap, robots, hreflang, redirect 301; dokumentasi env Dokploy + `CORS_ORIGINS`; build produksi & smoke semua route. | Semua URL sitemap 200; redirect 301 terverifikasi `curl -I`; JSON-LD valid; build + start produksi lolos smoke; catatan deploy di `docs/`. | ya |

## 9. Verifikasi (perintah & assertion)

Lokal (hindari port 4000 milik proyek lain; konvensi Sigma: BE 4100, FE 3202):

```bash
# BE dengan DB QA (pola skill sigma-professional-web), dari sigma-talenta-api
DB_NAME=sigma_talenta_qa PORT=4100 NODE_ENV=development npx tsx src/server.ts

# FE, dari sigma-talenta-web
NEXT_PUBLIC_API_URL=http://localhost:4100 NEXT_PUBLIC_SITE_URL=http://localhost:3202 npm run build
npx next start -p 3202
```

- Build: `npm run build`; tipe: `npx tsc --noEmit`; lint: `npm run lint` (0 error).
- BE: `DB_NAME=sigma_talenta_qa sequelize-cli db:migrate` → `db:migrate:undo` (3 migrasi) → `db:migrate`; `DB_NAME=sigma_talenta_qa npm test` (vitest, setelah `db:test:setup`).
- API: `curl -H 'X-Product: MAIN' http://localhost:4100/api/public/chapters` → 3 item; `curl .../chapters/professional` → 200; `curl .../chapters/tidak-ada` → 404; `curl -X POST .../api/public/leads` dengan payload valid → 201 dan `SELECT count(*) FROM leads` naik 1; payload tanpa field wajib → 400; submit cepat berulang → 429.
- Admin: request `/api/admin/chapters` tanpa token → 401; token admin MAIN bisa CRUD chapter, tidak bisa menyentuh baris produk PROFESSIONAL (403/404).
- FE: `curl -sI http://localhost:3202/` → 307/308 ke `/en`; `/about` → 301 `/en/about`; `/en/professional` 200 + hostname `professional.sigma-talenta.com` ada di HTML.
- Browser (headless): semua route 200 di `/en` & `/id`; `document.documentElement.scrollWidth <= clientWidth` di 390/1440; screenshot beranda & tiap bab untuk review; alur admin (login → buat bab → tampil di situs; submit form → lead masuk inbox).

## 10. Status pelaksanaan

| Batch | Status | Bukti |
|---|---|---|
| 1 Scaffold & fondasi FE | selesai | `npm run build` sukses; `tsc --noEmit` 0; `lint` 0 error; server :3202 `/`→307 `/en`, `/en` & `/id` 200, legacy 301 (`/about`, `/services/*`→`/en/manpower`, `/blog/*`, `/jobs-listing`); `/en/unknown` 404; overflow 0 di 1440 & 390 (beranda, bab, menu terbuka); menu mobile & switch EN/ID OK; Dockerfile tidak di-build (docker tidak tersedia lokal). Commit `feat: scaffold MAIN portal foundation`. |
| 2 BE chapters + leads | selesai | Migrasi `20261222100001..03` (chapters, lead_types, leads) + seeder `20261222000101` (3 bab MAIN + `GENERAL_CONTACT`); di DB QA migrate→undo×3→migrate lolos; `npm test` 56/56 lolos; curl QA: `GET /api/public/chapters` MAIN → 3 bab urut `[professional,manpower,hospitality]`, detail 200 & slug asing 404, `lead-types` → `GENERAL_CONTACT`, `POST /leads` 201 (id+status saja), nama kosong 400, honeypot 201 tanpa simpan (`count(leads)`=6 = 1 valid + 5 submit rate-test), request ke-6 → 429; admin MAIN CRUD bab + PATCH lead (`CONTACTED`, catatan) OK, admin PROFESSIONAL 403, tanpa token 401, `ipAddress`/`userAgent` tidak dikembalikan; `admin/stats` → `chapters=3`, `leads={total:6,NEW:5}`. `docs/API-GUIDE.md` diperbarui. Catatan: repo API berisi WIP lama yang belum di-commit, jadi batch ini belum di-commit di repo API. |
| 3 Beranda final | selesai | Hero (eyebrow/H1/lead/CTA), panel indeks 3 bab, strip fakta (03 bab · 29 klien · 01 grup), grid 3 bab dari `GET /api/public/chapters` (tagline + highlights CMS; fallback statis bila API mati — build tanpa API tidak gagal), section "Why" navy + kutipan Branson, logo wall 18 klien terpilih (dari 29, dipilih via contact sheet), teaser About, CTA band; copy EN/ID final (tanpa teks placeholder yang tampil); `tsc` 0, `lint` 0, build sukses. Terverifikasi di 3202 dengan BE QA 4100: `/en` & `/id` 200, 3 kartu → `/en/professional|manpower|hospitality`, 6 link bab (hero+grid), 18 logo termuat (`complete` semua), audit kontras otomatis (canvas/oklch) = 0 isu pada header/main/footer, overflow 0 & tidak ada elemen melewati viewport di 390/768/1024/1440, screenshot desktop & mobile direview; fix: `min-w-0` pada grid item hero (sebelumnya track grid 379px > 358px dan terpotong `overflow-hidden`). |
| 4 Halaman bab + About + Contact + Privacy | selesai | Halaman bab: breadcrumb + `Bab 01/03`, H1+tagline, strip fakta (bab, situs bab, jumlah layanan, kontak), "At a glance" (summary+highlight dari CMS), kartu situs bab, grid layanan dari `GET /api/public/services` dengan `X-Product: <productCode>` (PROFESSIONAL → 5 layanan), empty state rapi untuk MANPOWER/HOSPITALITY yang belum diisi, CTA; fallback statis bila API mati, 404 hanya bila API bilang 404. About: cerita, 4 nilai, tim 3 orang dengan foto hasil crop 4:5 (`public/team/`), CTA navy. Contact: info grup + form (name, email, whatsapp, company, interest, message, honeypot) via server action `submitContact` → `POST /api/public/leads`, sukses/gagal terlokalisasi, tombol kirim lagi meremount form. Privacy: dokumen EN/ID 7 bagian + tanggal. Verifikasi: build/tsc/lint 0; `/en|id` semua route 200; submit form di browser → panel "Message received", baris DB terbaca di admin (`name`, `email`, `whatsapp=081234567890`, `details={company:"PT Verifikasi",interest:"MANPOWER"}`, `sourceUrl`, `status=NEW`, tanpa ip/userAgent); overflow 0 & violations kosong di 390/1440 untuk 6 halaman; audit kontras 0 isu di semua halaman; screenshot chapter/about/contact direview. |
| 5 CMS admin MAIN | selesai | `/admin/login` (split-panel, show/hide password, error invalid creds & rate limit), guard proxy `/admin/*` tanpa cookie → 307 login, cookie ber-token → `/admin/login` dialihkan ke `/admin`; shell sidebar (Dashboard, Chapters, Leads, Media, kartu user + Sign out) + topbar + menu user; Dashboard (tile Chapters/New leads/Media + 5 lead terbaru, `GET /admin/stats`); Chapters CRUD (list, form 3 seksi: Basics/Summary/Links & appearance, slug otomatis, hapus via dialog) — edit tagline Professional → banner "Saved" dan halaman publik `/en/professional` langsung berubah; buat `QA Chapter` (slug `qa-chapter`, INACTIVE) → muncul di list, publik 404; hapus → list kembali 3; Leads: inbox + filter status + search + pagination, detail (kontak, form answers, pesan, source URL), form status+catatan → `PATCH` tersimpan (`CONTACTED` + catatan), Danger zone hanya SUPER_ADMIN; Media: upload via file picker → banner + preview termuat, hapus → kosong. Verifikasi browser nyata dengan `admin-main` di DB QA; audit kontras otomatis 0 isu (dashboard, chapters, edit, lead detail, media, login); overflow 0 & violations kosong di 1440 dan 390; build/tsc/lint 0. Perbaikan selama batch: preview media relatif `/uploads/...` diproksi lewat rewrite Next `/uploads/:path*` → API (sebelumnya diblok CORS/CORP lintas origin); `--destructive` digelapkan ke `#b42318` (tombol Delete 3.97 → AA); separator breadcrumb topbar `text-muted-foreground`; gambar grid media `loading="eager"`. |
| 6 Isi CMS bab + identitas visual induk | selesai | **Layanan**: seeder `20261222100001-seed-chapter-services.js` (idempotent, fixed UUID) — MANPOWER 8 layanan (Payroll Outsourcing, HR Operations Outsourcing, Manpower Outsourcing, Employer of Record (EOR), Engineering Technical Services, Housekeeping Services, Security Services, Cleaning Services) dari katalog legacy + HOSPITALITY 6 layanan (Hotel & F&B Staffing, Housekeeping & Public Area Teams, Guest Services & Front Office Support, Event & Banquet Crew, Training & Service Standards, On-site Supervisory Management). Di DB QA fresh migrate+seed:all sukses; API `public/services` X-Product MANPOWER → 8, HOSPITALITY → 6, PROFESSIONAL tetap 5; halaman `/en/manpower` & `/id/manpower` menampilkan 8 kartu layanan, `/en/hospitality` 6 kartu. **Identitas visual induk** (tidak lagi meniru Professional biru/emas): palet baru pine ink `#12332c` + emerald `#0f6b52` + mint `#9fd8c0` + paper `#f7f5ef`; token `navy/brass` → `ink/brand` (`brand-deep`, `brand-light`), varian tombol `brand`/`brand-outline`; tiap bab punya warna sendiri (Professional biru→emas, Manpower biru→merah, Hospitality biru→aqua) untuk bar gradient kartu, nomor & bullet; `GroupMark` 3 diamond + `Wordmark` baru; logo bab di `public/brand/` (`professional.webp` dari Sigmapro, `manpower.png` legacy, `hospitality.svg` dibuat senada); logo bab tampil di hero index, kartu bab, dropdown & menu mobile; admin ikut palet + mark. **Navbar**: morph saat scroll persis pola professional (bar penuh → pill melayang rounded-2xl `bg-background/95` + shadow saat scrollY>12); nav Bab dijadikan satu dropdown (3 baris logo+nama+catatan+nomor, footer "Compare all three"); menu mobile panel dengan 3 baris bab berlogo. **Copy** EN/ID diperkaya (hero, chapters, why, CTA, meta, catatan dropdown). Verifikasi: build/tsc/lint 0; dropdown dibuka via klik pointer → 3 logo termuat (w 520/500/500), klik item → `/en/hospitality`; `/en`, `/id`, manpower, hospitality, about, contact, privacy, header scrolled, dropdown terbuka, menu mobile, admin login/dashboard/chapters: audit kontras otomatis 0 isu, overflow 0 & violations kosong di 1440 & 390; screenshot direview. Fix selama batch: teks `text-foreground/60|65` (4.32–4.44:1) dinaikkan ke `/75`; catatan dropdown Manpower dipendekkan agar tidak terpotong; bg pill scrolled dinaikkan ke `/95`. |
| 6b Revisi pemilik: tema, bahasa perusahaan/divisi, tata letak tengah, hero berisi kartu divisi | selesai | **Tema**: dukungan mode terang/gelap (`next-themes`, `ThemeProvider` di layout situs, `ThemeToggle` di header desktop & menu mobile, persist `sigma-theme`); token gelap di `html.dark .site-theme` (latar #0a1512, kartu #10201b, brand #147a5c, eyebrow #93ddc0, warna divisi versi terang), admin tetap terang (custom-variant `dark` dibatasi `.site-theme *`); token `--deep` dipisah dari `--ink` agar pita gelap tetap gelap saat `--ink` menjadi terang. **Bahasa**: Sigma Talenta = perusahaan, Professional/Manpower/Hospitality = divisi (EN "divisions", ID "divisi"); seluruh copy EN/ID, dropdown, footer, halaman divisi, dan label admin (sidebar/topbar/judul/tabel/tombol "New division"/"Save division") diperbarui; meta title/description baru. **Tata letak**: beranda sampai kontak dibuat rata tengah (header, paragraf, kartu, CTA); beranda kini hero terpusat + 3 kartu divisi di hero (`#divisions`), section bab terpisah dihapus; halaman divisi: logo divisi + breadcrumb + fakta terpusat, kartu situs & layanan terpusat; About: cerita/nilai/tim/CTA terpusat; Contact: 3 kartu info + form max-w-2xl terpusat; footer tanpa nomor urut. **Anti-slop angka**: tidak ada lagi 01/02/03 (nomor kartu, range "01 — 03", "Chapter 01/03", nomor layanan, nomor nilai/why, nomor footer) — diverifikasi `body.innerText` tidak memuat pola `0[1-9]`. Verifikasi: build/tsc/lint 0; toggle tema via klik nyata (html.dark, persist setelah reload); audit kontras otomatis 0 isu untuk 7 halaman (en/id/manpower/hospitality/about/contact/privacy) di terang DAN gelap, header scrolled, dropdown terang/gelap, menu mobile terang/gelap, admin (login/dashboard/chapters) tetap terang; overflow 0 & violations kosong di 1440 & 390 kedua tema; screenshot hero, kartu divisi, divisi, about, contact, dark theme, admin direview. Fix: `--brand` dark #1f8f6c → #147a5c (teks putih 4.04 → lolos AA); hover link footer `brand-deep`; logo kartu `loading="eager"`; `chapterNumber` dihapus. |
| 6c Halaman 404 + fallback divisi saat API lama/tanpa data | selesai | **Fix 404 divisi**: produksi API lama (`api.sigma-talenta.com`) belum punya `/api/public/chapters` (404) dan services kosong; sebelumnya `loadChapter` menganggap 404 API = divisi tidak ada → `/professional` dkk 404. Sekarang `lib/chapters.ts` memuat `CHAPTER_FALLBACK` (tagline/summary/highlights per divisi) + `CHAPTER_SERVICE_FALLBACK` (5/8/6 layanan); `loadChapter` selalu kembali ke konten statis (slug valid dibatasi 3 divisi), `loadServices` fallback bila API gagal/kosong; home memakai fallback yang sama. Diverifikasi build terhadap API produksi lama + FE 3202: `/professional`, `/manpower`, `/hospitality` → 307 `/en/...` → 200 dengan konten & layanan lengkap (5/8/6), `/en` 200; dengan API QA juga 5/8/6. **404 page dengan Lottie**: animasi Lottie buatan sendiri (`public/lottie/lost-page.json`: 3 diamond divisi melayang + ring emerald, 2 detik loop, `lottie-web` 5.13 di `NotFoundView`, autoplay via `useEffect`, hormati `prefers-reduced-motion` → frame statis). Satu komponen 404 dipakai di semua tempat: `(site)/[locale]/not-found.tsx` (semua URL publik tak dikenal, slug divisi asing, `/en|id/...` maupun path tanpa locale via redirect proxy, 404 `notFound()` halaman), `(admin)/admin/(protected)/[...rest]/page.tsx` + `not-found.tsx` (path admin tak dikenal tetap di dalam shell admin + link kembali ke dashboard), `app/global-not-found.tsx` + `experimental.globalNotFound` (dokumen 404 global). Copy EN/ID, link beranda/kontak/3 divisi, judul tab dirapikan (override emoji bawaan Next), kontras AA terang & gelap, overflow 0 di 1440/390. Verifikasi: build/tsc/lint 0; `/en/nope`, `/id/nope`, `/zzz`, `/en/keuangan`, `/admin/no-such-page` → 404 dengan Lottie SVG termuat & beranimasi (transform berubah antar frame saat tab visible; statis saat reduced-motion); audit kontras 0 isu (terang/gelap); title EN "Page not found — Sigma Talenta", ID "Halaman tidak ditemukan — Sigma Talenta". |
| 6d Rebrand logo family — Opsi A (branded house) | selesai | **Satu master emblem** (cap/wings + globe monoline + titik bawah) dipakai induk & 3 divisi; hanya warna globe yang berbeda: Professional emas `#bf8a1e`, Manpower terracotta `#b8502c`, Hospitality teal `#0b7a8c`; basis tetap pine ink `#12332c`. File baru SVG transparan 500×120 dengan teks sudah dikonversi ke path (Poppins Bold/SemiBold via opentype.js; tidak bergantung font viewer): `public/brand/{professional,manpower,hospitality}.svg` (geometri identik, hanya globe beda), `public/brand/sigma-talenta.svg` (lockup induk emblem + SIGMA TALENTA), favicon `src/app/icon.svg`, `apple-icon.png`, `logo-512.png` dari tile pine+emblem mint; OG image `/og` kini memakai emblem induk (PNG base64) + wordmark + footer 3 warna divisi. `Wordmark`/`ParentMark` inline (emblem currentColor + `--logo-globe` yang adaptif terang/gelap); admin sidebar ikut `ParentMark`; `GroupMark` (3 diamond) dipertahankan sebagai aksen sekunder. Token warna disinkronkan di `globals.css`: primary text-safe & partner vivid — Professional `#8f6410/#bf8a1e`, Manpower `#b8502c/#d97557`, Hospitality `#0b7a8c/#17a1b3`; dark `#e3b45a/#f0c87e`, `#ff9a7c/#ffc0ab`, `#6bd6e8/#9fe7f1`; gradient bar `ACCENT_STYLES` diseragamkan (primary→secondary); label aksen admin jadi "Professional (gold) / Manpower (terracotta) / Hospitality (teal)" & form "Professional — gold" dst. Chip logo header dropdown dilebarkan otomatis (`w-auto`, logo h-7, panel 23.5rem), kartu divisi h-8, hero divisi box w-44 h-16 + logo h-9 (tidak terpotong). File legacy `professional.webp` & `manpower.png` dibiarkan (tidak dipakai). Verifikasi: build/tsc/lint 0; browser light+dark `/en`, `/en/professional|manpower|hospitality`, `/en/nope`, mobile menu — audit kontras 0 isu di 5 halaman terang & 6 halaman gelap, overflow 0 di 1440 & 390, logo tidak ter-clip di chip kartu/hero/menu mobile, emblem dark memakai `--logo-globe` rgb(88,199,158); API QA: `/admin` memuat ParentMark & override `--logo-globe`, `/admin/chapters` label baru, form edit label baru, halaman publik 5/8/6 layanan; OG `/og` 200 PNG direview visual (emblem utuh, footer 3 warna). |
| 7 SEO + env Dokploy (deploy ditunda atas permintaan) | selesai | **SEO**: metadata lengkap per halaman/locale — title (home absolute, divisi absolute `Sigma Talenta <X>`, halaman lain `X | Sigma Talenta`), meta description (divisi pakai ringkasan), canonical, hreflang `en`/`id`/`x-default`, OpenGraph + Twitter card dengan gambar dinamis `/og?title=…&subtitle=…&locale=…` (route `app/og/route.tsx`, 1200×630 PNG, dibuka dari proxy); `app/robots.ts` (allow /, disallow /admin, sitemap + host) dan `app/sitemap.ts` (14 URL en/id untuk home, 3 divisi, about, contact, privacy + alternates hreflang); JSON-LD valid: Organization (logo 512, contactPoint, address, subOrganization 3 divisi) + WebSite di semua halaman situs, BreadcrumbList di halaman divisi/about/contact/privacy; logo `public/brand/logo-512.png` + `apple-icon.png`; admin `noindex, nofollow`, halaman 404 `noindex`. Verifikasi nyata (build `NEXT_PUBLIC_SITE_URL=https://sigma-talenta.com` + API produksi lama): canonical/hreflang/og:url/og:locale(id_ID) absolut ke domain produksi; 2–3 blok JSON-LD valid per halaman (parse JSON lolos); `/robots.txt` & `/sitemap.xml` (content-type application/xml, 14 URL + 42 hreflang); `/og` 200 image/png 1200×630 untuk EN/ID & divisi (direview visual); `/en/professional` description kini ringkasan; legacy 301 redirect tetap; build/tsc/lint 0. **Env Dokploy**: `docs/DEPLOY-ENV.md` — build args FE (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`) + runtime, env API (DATABASE_URL, DB_SSL, JWT_SECRET/EXPIRES_IN, CORS_ORIGINS, STORAGE_* R2/S3 atau volume /app/uploads, SEED_DB/ADMIN_EMAIL/ADMIN_PASSWORD, DB_WAIT_VERBOSE), urutan deploy & smoke test. Deploy aktual ditunda. |

## 11. Risks

| Risiko | Mitigasi |
|---|---|
| Konten Hospitality tidak ada sumbernya di situs lama. | Copy awal ditandai draft (A2); minta copy final sebelum batch 6. |
| Batas layanan Manpower vs Hospitality kabur (Housekeeping, Cleaning, Security ada di situs Manpower lama). | Induk tidak hardcode daftar layanan; tarik dari CMS masing-masing produk; kepemilikan layanan diputuskan di CMS. |
| Testimoni & T&C lama palsu/kosong; privacy boilerplate. | Tidak dimigrasi (A3, A5); privacy ditulis ulang; T&C menunggu teks resmi. |
| Dua set kontak berbeda (legacy vs Professional). | A4 memilih set Professional; legacy dikonfirmasi ke user sebelum batch 4. |
| Migrasi baru menyentuh DB bersama 4 produk. | Semua tabel baru ber-`product_id` + `requireProductAccess`; migrate–undo–migrate di DB QA sebelum menyentuh DB dev; test isolasi produk untuk MAIN vs PROFESSIONAL. |
| Admin MAIN tanpa batas modul membengkak (articles/faqs/dll). | Dibatasi ke Chapters/Leads/Media/Dashboard (A9); modul lain ditambah hanya atas permintaan. |
| Konten CMS satu bahasa (Inggris) sementara UI bilingual. | Dicatat di A10; bila perlu konten ID, tambah kolom terjemahan sebagai batch terpisah. |
| Logo klien & foto tim dari WordPress mungkin resolusi rendah / butuh izin. | Review kualitas di batch 3; hanya logo tajam yang dipakai; bisa diganti SVG resmi. |
| `NEXT_PUBLIC_*` di-inline saat build; CORS produksi ketat. | Env sebagai build-arg Dockerfile (pola Professional); `CORS_ORIGINS` ditambah `https://sigma-talenta.com` di Dokploy. |
| Port lokal bentrok (`next dev` menolak instance kedua, port 4000 terpakai proyek lain). | Selalu `next build` + `next start -p 3202`, BE di 4100. |
| URL lama diindeks Google / dibagikan. | Peta 301 di batch 7; verifikasi `curl -I` tiap URL lama. |
