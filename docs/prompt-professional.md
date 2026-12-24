# Prompt untuk Sigma Professional — Layanan, Artikel, Klien & Admin

> Salin seluruh isi dokumen ini sebagai prompt untuk agent/developer yang mengerjakan **Sigma Professional** (brand `PROFESSIONAL` di bawah Sigma Talenta Group). Ganti bagian `[ISI ...]` bila perlu.

---

## Peran & tujuan

Kamu bekerja pada **website Sigma Professional** (brand `PROFESSIONAL`), salah satu dari tiga brand specialist Sigma Talenta Group (Professional, Manpower, Hospitality). Tugasmu:

1. Menyamakan konten **layanan (services)** Sigma Professional dengan daftar resmi di bawah.
2. Memanfaatkan fitur pusat yang **sudah ada** — **Articles**, **Clients**, dan **Admin console** — tanpa membangun ulang CMS/admin/uploader.
3. Memastikan website Sigma Professional menampilkan data brand `PROFESSIONAL` dengan benar dari API pusat (header `X-Product: PROFESSIONAL`).

Platform pusat sudah berjalan dan dipakai bersama oleh ketiga brand:
- Backend API: `sigma-talenta-api` (Express + Sequelize + PostgreSQL).
- Admin console: `sigma-talenta-web` di `/admin` (dipakai Super Admin & Brand Admin).

Periksa dulu isi repo yang sedang kamu kerjakan (framework, struktur, konvensi, komponen yang ada) sebelum mengubah apa pun. Jangan merusak halaman/citra brand lain.

---

## 1) Daftar layanan resmi (canonical)

Daftar ini adalah **sumber kebenaran** untuk konten layanan. Ejaan sudah dirapikan (gunakan "Outsourcing", bukan "Outsorching/Outcourcing"). Urutan tampil mengikuti `sortOrder` (1, 2, 3, …).

### Sigma Professional — `PROFESSIONAL` (fokus utama)

| # | Judul layanan | Slug yang disarankan |
|---|---|---|
| 1 | Tax & Bookkeeping Services | `tax-bookkeeping-services` |
| 2 | Accounting Process Outsourcing | `accounting-process-outsourcing` |
| 3 | Payroll Services Outsourcing | `payroll-services-outsourcing` |
| 4 | Finance Management Services | `finance-management-services` |
| 5 | Corporate Compliance & License Services | `corporate-compliance-license-services` |

### Sigma Manpower — `MANPOWER` (referensi; samakan bila kamu punya akses ke CMS pusat)

| # | Judul layanan | Slug yang disarankan |
|---|---|---|
| 1 | Project / Seasonal Manpower Outsourcing | `project-seasonal-manpower-outsourcing` |
| 2 | Recruitment Process Outsourcing (RPO) | `recruitment-process-outsourcing-rpo` |
| 3 | Employer of Record (EOR) | `employer-of-record` |
| 4 | Business Process Outsourcing (BPO) | `business-process-outsourcing-bpo` |

### Sigma Hospitality — `HOSPITALITY` (referensi; samakan bila kamu punya akses ke CMS pusat)

| # | Judul layanan | Slug yang disarankan |
|---|---|---|
| 1 | Cleaning Services | `cleaning-services` |
| 2 | Security Services | `security-services` |
| 3 | Front Office Services Outsourcing | `front-office-services-outsourcing` |
| 4 | Housekeeping Services | `housekeeping-services` |
| 5 | Driver Services | `driver-services` |
| 6 | Food & Beverages | `food-beverages` |
| 7 | Guest Attendant Services | `guest-attendant-services` |
| 8 | Daily Worker | `daily-worker` |

**Penting — data lama di CMS pusat masih berbeda dari daftar resmi di atas.** Seed lama saat ini berisi antara lain:
- PROFESSIONAL: *Staffing*, *Tax Compliance & Advisory*, *Accounting & Financial Statements*, *Bookkeeping*, *Financial Management*, *Payroll & HR Administration* (+ *Hidden Svc* INACTIVE).
- MANPOWER: *Payroll Outsourcing*, *HR Operations Outsourcing*, *Manpower Outsourcing*, *Employer of Record (EOR)*, *Engineering Technical Services*, *Housekeeping Services*, *Security Services*, *Cleaning Services*.
- HOSPITALITY: *Hotel & F&B Staffing*, *Housekeeping & Public Area Teams*, *Guest Services & Front Office Support*, *Event & Banquet Crew*, *Training & Service Standards*, *On-site Supervisory Management*.

Lakukan sinkronisasi ke daftar resmi (lihat bagian "Langkah kerja"):
- Perbarui judul/slug/urutan yang konsepnya sama (misal `Employer of Record (EOR)` tetap slug `employer-of-record`).
- Buat layanan baru yang belum ada; **nonaktifkan (`status: INACTIVE`) atau hapus** layanan lama yang tidak lagi ada di daftar resmi.
- Perhatikan kepemilikan brand: **Cleaning Services, Security Services, dan Housekeeping Services kini milik HOSPITALITY**, bukan MANPOWER.
- Jangan mengisi deskripsi layanan dengan klaim karangan; jika materi resmi belum ada, biarkan `shortDescription`/`description` kosong atau isi hanya ringkasan netral yang diturunkan dari nama layanan.

---

## 2) Fitur pusat yang SUDAH ADA (jangan dibangun ulang)

### A. Articles (artikel blog) — sudah ada di backend & admin

- **Admin CRUD** (butuh login admin): `GET/POST /api/admin/articles`, `GET/PUT/DELETE /api/admin/articles/:id`.
  - Konten rich text HTML (editor Tiptap), sanitasi server-side.
  - **Dwibahasa**: English di `title`, `excerpt`, `content`; Bahasa Indonesia di `titleId`, `excerptId`, `contentId` (opsional; fallback ke English per field jika kosong).
  - Field lain: `slug` (unik per brand, lowercase-hyphen), `coverImage` (URL hasil upload media), `status` (`DRAFT` | `PUBLISHED` | `ARCHIVED`), `publishedAt` (diisi otomatis saat published), `productId`/brand (tidak bisa diubah setelah dibuat), `author`.
  - `SUPER_ADMIN` boleh semua brand; `PRODUCT_ADMIN` hanya brandnya sendiri (403 untuk brand lain).
  - Admin console punya halaman `/admin/articles` (daftar, filter brand/status, editor Tiptap + upload gambar inline ke media library, tab English/Bahasa Indonesia, cover 16:9, status).
- **Public API** (tanpa login, **wajib header `X-Product`**):
  - `GET /api/public/articles?limit=50` — hanya `PUBLISHED`; dengan `X-Product: PROFESSIONAL` → hanya artikel Professional; dengan `X-Product: MAIN` → gabungan semua brand (tiap baris berisi `product {id, code, name}`).
  - `GET /api/public/articles/:slug?brand=PROFESSIONAL` — detail artikel; `brand` opsional untuk MAIN, untuk brand product tetap ter-scope.
  - Bentuk data artikel: `id, productId, authorId, title, titleId, slug, excerpt, excerptId, content, contentId, coverImage, status, publishedAt, createdAt, updatedAt, product, author`.
  - Konten `content`/`contentId` sudah disanitasi BE (HTML: heading, p, list, quote, link `target="_blank" rel="noopener noreferrer"`, `img` URL `/uploads/...` atau R2 https).
- **Aturan tampil**: `/en` memakai field English; `/id` memakai `*Id` bila terisi dan fallback ke English bila kosong. Artikel brand juga tampil di blog portal grup (`/en/blog`, `/id/blog`) dengan CTA ke halaman brand; artikel milik `MAIN` tanpa CTA brand.

### B. Clients (logo klien) — sudah ada di backend & admin

- **Admin CRUD**: `GET/POST /api/admin/clients`, `GET/PUT/DELETE /api/admin/clients/:id`.
  - Field: `name`, `logoUrl` (upload via media library), `productId` (brand pemilik; PRODUCT_ADMIN terkunci ke brandnya), `sortOrder`, `status` (`ACTIVE` | `INACTIVE`).
  - Logo PNG/JPG/WEBP maks 2 MB; tampilan publik di tile putih (logo PNG transparan paling bagus).
  - Admin console punya `/admin/clients` (filter brand untuk SUPER_ADMIN, badge brand, upload logo, status, urutan).
- **Public API** (wajib `X-Product`):
  - `GET /api/public/clients?limit=100` — hanya `ACTIVE`, urut `sortOrder ASC, createdAt ASC`; `X-Product: PROFESSIONAL` → klien Professional saja; `X-Product: MAIN` → klien aktif semua brand (baris berisi `product {id, code, name}`).
- **Fallback**: portal grup menampilkan 18 logo klien legacy sebagai cadangan selama tabel `clients` belum punya baris ACTIVE; begitu ada satu klien ACTIVE, daftar dari database menggantikannya. (Saat ini data klien di DB dev masih kosong — itu wajar.)

### C. Admin console & fitur admin — sudah ada

Admin console `sigma-talenta-web` (`/admin`) sudah memiliki:
- **Login** (`/admin/login`), lupa/reset password via link dari Super Admin (`/admin/reset-password/<token>`), redirect login pertama ke ganti password.
- **Dashboard**: KPI artikel/klien/lead/media, artikel & lead terbaru, aksi cepat, kartu Panduan Admin, ringkasan akun.
- **Articles**, **Brands** (`/admin/chapters`), **Clients**, **Team** (`/admin/team`, khusus SUPER_ADMIN), **Leads** (`/admin/leads`), **Media** (`/admin/media`), **Admins** (`/admin/users`, khusus SUPER_ADMIN), **Change password** (`/admin/account/password`), dan **Panduan** hard-coded Bahasa Indonesia (`/admin/panduan`).
- **Peran**: `SUPER_ADMIN` (semua brand + menu Team/Admins) dan `PRODUCT_ADMIN` (hanya data brandnya sendiri).
- **Password policy** untuk ganti/reset password: minimal 8 karakter, ada huruf kecil, huruf besar, angka, dan 1 karakter khusus; form punya ikon mata (show/hide) + checklist live.
- **Admins**: buat admin (password awal min 8, wajib ganti saat login pertama), edit nama/role/brand/status, nonaktifkan, dan tombol **Reset link** (link sekali pakai, tampil sekali, berlaku 24 jam, dikirim manual — tidak ada email otomatis). Tidak ada hapus admin; Super Admin aktif terakhir dilindungi.
- **Media library**: `POST /api/admin/media` (multipart field `file`, maks 10 MB) → disimpan di Cloudflare R2 saat produksi (lokal: `/uploads/...`); dipakai untuk cover & gambar konten artikel, logo klien, foto tim, gambar brand.

**Jangan membuat admin/CMS/uploader baru di repo brand.** Jika website Professional butuh akses admin, arahkan ke admin console pusat (`/admin`); jika butuh data admin/upload, gunakan API pusat dengan token admin.

### D. Endpoint pendukung lain yang tersedia (butuh `X-Product`)

- `GET /api/public/services?limit=100` dan `GET /api/public/services/:slug` — layanan ACTIVE per brand, urut `sortOrder ASC`; field: `id, productId, title, slug, shortDescription, description, icon, image, sortOrder, status, createdAt, updatedAt, product`. **Belum ada kolom bahasa Indonesia untuk services.**
- `GET /api/public/chapters` / `:slug` — profil brand untuk portal grup (X-Product `MAIN`).
- `GET /api/public/lead-types` dan `POST /api/public/leads` — daftar tipe lead & kirim pesan dari form kontak (rate limit 5 kiriman / 10 menit / IP; kiriman masuk ke menu Leads admin).
- `GET /api/public/industries`, `/api/public/faqs`, `/api/public/pages/:slug` — konten lain per brand.

---

## 3) API admin (untuk sinkronisasi layanan/konten, bila kamu punya akses)

Semua endpoint admin memakai:
```http
Authorization: Bearer <TOKEN_SETELAH_LOGIN>
X-Product: PROFESSIONAL
Content-Type: application/json
```

Login:
```bash
curl -s -X POST "$API/api/auth/login" \
  -H "Content-Type: application/json" \
  -H "X-Product: PROFESSIONAL" \
  -d '{"email":"[EMAIL_ADMIN]","password":"[PASSWORD]"}'
```

Services (khusus sinkronisasi daftar layanan):
- `GET /api/admin/services?limit=100` — daftar semua layanan dalam scope brand admin; SUPER_ADMIN boleh menambah `?all=true&productId=<uuid>`.
- `POST /api/admin/services` — body: `title, slug, shortDescription?, description?, icon?, image?, sortOrder?, status?, productId?` (PRODUCT_ADMIN dipaksa ke brandnya; SUPER_ADMIN wajib/ memilih `productId`).
- `GET /api/admin/services/:id`, `PUT /api/admin/services/:id`, `DELETE /api/admin/services/:id`.
- Slug harus lowercase-hyphen; unik per brand.

Contoh membuat/menyamakan layanan Professional:
```bash
curl -s -X POST "$API/api/admin/services" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Product: PROFESSIONAL" \
  -H "Content-Type: application/json" \
  -d '{"title":"Tax & Bookkeeping Services","slug":"tax-bookkeeping-services","sortOrder":1,"status":"ACTIVE"}'
```

Endpoint admin lain yang sudah ada: `/api/admin/articles`, `/api/admin/clients`, `/api/admin/media` (upload multipart `file`), `/api/admin/users` (khusus SUPER_ADMIN), `/api/admin/team` (khusus SUPER_ADMIN), `/api/admin/leads`, `/api/admin/chapters`, `/api/admin/stats`, `/api/admin/products`, `/api/admin/audit-logs`.

Format respons seragam:
```json
// sukses (list)
{ "success": true, "data": [ ... ], "message": "Success", "meta": { "page": 1, "limit": 50, "total": 5, "totalPages": 1 } }
// sukses (detail)
{ "success": true, "data": { ... }, "message": "Success" }
// error
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "...", "details": {} } }
```
Tanpa header `X-Product` pada endpoint publik → `400 PRODUCT_REQUIRED`.

---

## 4) Langkah kerja yang diminta

1. **Audit dulu** isi repo Sigma Professional: halaman/services, komponen kartu layanan, data article/client (kalau sudah ada/hard-code), konfigurasi env API, helper fetch/cache, gaya visual & token warna brand.
2. **Services**:
   - Pastikan website menampilkan 5 layanan resmi Sigma Professional di atas, berurutan 1–5.
   - Idealnya data diambil dari `GET /api/public/services` (header `X-Product: PROFESSIONAL`) sehingga CMS jadi sumber kebenaran; jika konten masih hard-coded, ganti ke API atau minimal samakan isi/urutan dengan daftar resmi lalu catat langkah sinkronisasi CMS-nya.
   - Jika kamu punya akses ke CMS/backend pusat, sinkronkan ketiga brand dengan matriks di bagian 1 (Professional dulu, lalu Manpower & Hospitality), perbaiki kepemilikan brand (Cleaning/Security/Housekeeping → HOSPITALITY), nonaktifkan/hapus layanan lama yang tidak ada di daftar resmi. Jangan menghapus layanan brand lain tanpa memastikan.
3. **Articles**:
   - Ambil artikel PUBLISHED dari `GET /api/public/articles` dengan `X-Product: PROFESSIONAL` (atau tampilkan artikel yang relevan sesuai arsitektur situs).
   - Render konten HTML yang sudah disanitasi (jangan escape ulang; jangan inject HTML mentah dari sumber lain), dukung dwibahasa (field `*Id` fallback ke English) jika situs punya locale.
   - Tautkan ke detail artikel yang benar (mis. `/en/blog/<slug>` atau `/id/blog/<slug>` di portal grup dengan `?brand=PROFESSIONAL`), atau buat halaman detail sendiri dari data API yang sama — pilih yang paling konsisten dengan arsitektur repo dan jelaskan keputusannya.
   - Tangani state kosong/error (API mati / belum ada artikel) dengan rapi; jangan hard-code artikel tiruan.
4. **Clients**:
   - Tampilkan klien ACTIVE milik Professional dari `GET /api/public/clients` (`X-Product: PROFESSIONAL`) dengan logo di tile putih dan `alt` = nama klien.
   - Bila daftar kosong, tampilkan state kosong yang rapi atau fallback logo legacy yang sudah ada di repo (jangan memunculkan logo brand lain sebagai klien Professional).
5. **Admin feature**:
   - Jangan menduplikasi fitur admin/CMS/uploader. Dokumentasikan di README bahwa pengelolaan artikel, klien, layanan, media, lead, dan admin sudah dilakukan di admin console pusat (`/admin`), termasuk reset password (link 24 jam) dan ganti password (policy 8+ huruf kecil/besar/angka/karakter khusus).
   - Jika website butuh tombol/link "Admin" atau "Kelola konten", arahkan ke admin console pusat (atau subdomain admin yang berlaku) — bukan halaman admin baru.
6. **Kualitas**:
   - Ikuti desain & komponen repo yang ada; responsif (mobile/desktop) dan dukung dark mode bila repo memilikinya.
   - Gunakan variabel env untuk base URL API (jangan hard-code `localhost`).
   - Untuk media: URL produksi berupa URL absolut R2; di lokal path `/uploads/...` relatif terhadap origin API — pastikan prefiks yang benar jika FE dan API beda origin.
   - Jalankan lint, typecheck, build, dan tes yang tersedia; perbaiki sampai hijau.

---

## 5) Kriteria selesai (Definition of Done)

- [ ] Website Sigma Professional menampilkan **tepat 5 layanan resmi** Professional dengan judul & urutan sesuai daftar (dari API atau sinkron dengan CMS).
- [ ] Data layanan lama yang tidak ada di daftar resmi tidak lagi tampil di halaman Professional.
- [ ] Artikel Professional diambil dari API pusat (hanya PUBLISHED), ter-render rapi termasuk gambar inline, mendukung dwibahasa/fallback bila ada locale, dan punya state kosong/error yang baik.
- [ ] Klien Professional diambil dari `GET /api/public/clients` (X-Product PROFESSIONAL) dan tampil sesuai urutan; fallback/empty state jelas.
- [ ] Tidak ada admin/CMS/uploader baru yang menduplikasi admin console pusat; dokumentasi menunjuk ke `/admin`.
- [ ] `X-Product: PROFESSIONAL` dipakai di semua panggilan API publik; tidak ada base URL hard-coded.
- [ ] Lint/typecheck/build/tes repo lulus; perubahan dijelaskan singkat (file yang diubah, endpoint yang dipakai, langkah sinkronisasi CMS yang sudah/belum dilakukan).

---

## 6) Referensi cepat (Base URL & contoh panggilan)

Ganti `$API` dengan base URL backend (mis. `http://localhost:3000` di lokal; di produksi gunakan URL API yang berlaku).

```bash
# Services Professional (ACTIVE, urut sortOrder)
curl -s "$API/api/public/services?limit=100" -H "X-Product: PROFESSIONAL"

# Artikel Professional (hanya PUBLISHED)
curl -s "$API/api/public/articles?limit=50" -H "X-Product: PROFESSIONAL"

# Detail artikel
curl -s "$API/api/public/articles/<slug>?brand=PROFESSIONAL" -H "X-Product: PROFESSIONAL"

# Klien Professional
curl -s "$API/api/public/clients?limit=100" -H "X-Product: PROFESSIONAL"

# Tipe lead & kirim lead (form kontak)
curl -s "$API/api/public/lead-types" -H "X-Product: PROFESSIONAL"
curl -s -X POST "$API/api/public/leads" \
  -H "Content-Type: application/json" -H "X-Product: PROFESSIONAL" \
  -d '{"leadTypeCode":"[KODE]","name":"Nama","whatsapp":"08xxxxxxxxxx","email":"email@contoh.com","message":"Pesan","sourceUrl":"https://professional.sigma-talenta.com/"}'
```

Kode brand yang dipakai di platform pusat: `MAIN` (Sigma Talenta Group), `PROFESSIONAL`, `MANPOWER`, `HOSPITALITY`.

---

Jika ada bagian yang ambigu (mis. repo Sigma Professional belum punya dashboard/halaman artikel), ambil keputusan paling sederhana yang konsisten dengan arsitektur repo, catat asumsinya, dan laporkan di akhir pekerjaan.
