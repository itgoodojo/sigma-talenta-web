# Admin Users, Articles/Blog & Sidebar Tidy — Plan (v1)

Status: **draft untuk review** — belum ada kode yang diubah. Menunggu jawaban 3 pertanyaan (atau "lanjutkan" dengan asumsi default A1–A3).

## Decisions locked (dari permintaan)

| # | Keputusan |
|---|---|
| D1 | Admin Sigma Talenta bisa mengelola akun admin lain: membuat, mengubah (nama/role/brand/status), menonaktifkan, dan **reset password**; semua admin bisa **ganti password sendiri**. |
| D2 | Ada halaman **Blog / Articles** publik di portal grup. Artikel **milik brand** (pola ownership sama seperti Clients) dan **CTA diarahkan ke halaman brand**; admin bisa mengelola artikel dari admin console. |
| D3 | **Sidebar admin dirapikan** mengikuti komposisi shadcn Sidebar (grup jelas, item konsisten, collapse ke ikon + rail, menu akun lengkap). |
| D4 | Jawaban Q1: **sesuai rekomendasi** — CTA brand artikel → halaman brand portal grup (`/{locale}/{chapterSlug}`); artikel MAIN tanpa CTA brand (mengonfirmasi A1). |
| D5 | Jawaban Q2: **sesuai rekomendasi** — artikel dikelola SUPER_ADMIN (semua brand) + PRODUCT_ADMIN (brand sendiri); admin users/Team tetap SUPER_ADMIN only (mengonfirmasi A2). |
| D6 | Jawaban Q3: **sesuai rekomendasi** — login pertama admin baru diarahkan ke `/admin/account/password?first=1` + banner di dashboard sampai password diganti, bukan hard-lock (mengonfirmasi A3). |

## Pertanyaan (maks 3)

**Q1 — CTA brand pada artikel mengarah ke mana?**
Rekomendasi: halaman brand di portal grup (`/en/professional`, `/en/manpower`, `/en/hospitality`), bukan subdomain brand. Artikel milik MAIN (grup) tidak menampilkan CTA brand (hanya konten). Alternatif: subdomain brand (butuh URL eksternal per brand).
→ default **A1**: halaman brand di portal grup.

**Q2 — Siapa yang boleh mengelola artikel di admin?**
Rekomendasi: SUPER_ADMIN untuk semua brand + PRODUCT_ADMIN hanya artikel brand-nya sendiri (sama seperti Clients; brand terkunci, lintas brand 403). Alternatif: hanya SUPER_ADMIN.
→ default **A2**: SUPER_ADMIN semua brand + PRODUCT_ADMIN brand sendiri.

**Q3 — Akun admin baru & ganti password saat login pertama?**
BE membuat user baru dengan `mustChangePassword = true`. Rekomendasi: setelah login pertama, arahkan ke `/admin/account/password` dan tampilkan banner di dashboard sampai password diganti (tidak hard-lock; admin masih bisa navigasi). Alternatif: hard-lock via middleware sampai password diganti.
→ default **A3**: redirect sekali + banner, bukan hard-lock.

## Assumptions (bila Q1–Q3 tidak dijawab)

- **A1** CTA artikel → halaman brand portal grup (`/{locale}/{chapterSlug}`); artikel MAIN tanpa CTA brand. (Batch 4)
- **A2** Artikel: SUPER_ADMIN semua brand, PRODUCT_ADMIN hanya brandnya. **Admin users/Team tetap SUPER_ADMIN only.** (Batch 1, 3)
- **A3** Login pertama → redirect ke halaman ganti password + banner, bukan hard-lock. (Batch 1)
- **A4** Label nav publik: **"Articles"** (EN) / **"Artikel"** (ID) di antara About dan Contact. (Batch 4)
- **A5** Reset password memakai **reset link** yang di-generate admin lalu dikirim manual (tidak ada pengiriman email dari BE); link tampil sekali di UI + tombol Copy. (Batch 1)

## Current state → implication (terverifikasi di kode)

| Fakta (file) | Implikasi |
|---|---|
| BE sudah punya semua endpoint akun admin: `/api/admin/users` GET/POST/GET:id/PATCH:id/POST:id/reset-link, guard `requireRole('SUPER_ADMIN')` (`routes/admin/users.ts`); `userService` sudah menangani email unik 409, `productId` wajib untuk PRODUCT_ADMIN, tidak bisa ubah role/status diri sendiri (`CANNOT_MODIFY_SELF`), dan proteksi SUPER_ADMIN aktif terakhir (`LAST_SUPER_ADMIN`), serta `tokenVersion++` saat role/status/product berubah. | **Batch 1 = FE saja, tanpa migrasi & tanpa perubahan BE.** Semua aturan keamanan sudah ada; FE cukup form + pemetaan error. |
| BE auth: `POST /api/auth/change-password` (currentPassword + newPassword min 8, beda dari lama, `tokenVersion++`, `mustChangePassword=false`, audit `PASSWORD_CHANGE`, **mengembalikan `{token, user}` baru**); `GET /api/auth/reset-password/:token` (validasi) dan `POST /api/auth/reset-password` (token + newPassword; audit `PASSWORD_RESET`). `passwordResetService.createResetLink`: token mentah dikembalikan **sekali**, disimpan hash SHA-256, TTL 24 jam, sekali pakai, token lama user di-invalidate (`src/services/passwordResetService.ts`). | Reset page publik + action submit bisa langsung memakai endpoint ini. Ganti password **wajib mengganti cookie `token`** dengan token baru dari respons, kalau tidak sesi langsung invalid. Reset link ditampilkan sekali di UI (state client), tidak disimpan. |
| FE auth: hanya `login`/`logout` (`actions/auth.ts`); cookie `token` 8 jam (`lib/auth.ts` `setToken`); belum ada halaman/aksi ganti password, belum ada reset page, belum ada `/admin/users`. `lib/types.ts` belum punya tipe `AdminUser`. | Tambah `actions/password.ts`, `actions/users.ts`, 4 halaman admin + 1 halaman reset, tipe user. |
| BE Articles sudah lengkap: tabel `articles` (product_id FK products, author_id nullable, title, slug, excerpt, content, cover_image, status `DRAFT|PUBLISHED|ARCHIVED`, published_at), unique index **`(product_id, slug)`**; admin CRUD `/api/admin/articles` (SUPER_ADMIN + PRODUCT_ADMIN, product scope, `sanitizeArticleContent`, audit); public `/api/public/articles` + `/:slug` memakai `X-Product` dan **hanya filter satu `req.product.id`** (`articleService.listPublishedArticles(productId, …)` / `getPublishedArticleBySlug(productId, slug)`). | **Batch 2 tanpa migrasi.** Cukup ubah service/controller publik: `MAIN` = gabungan PUBLISHED semua brand + include `product`; detail resolve slug + optional `brand`. Slug bisa sama antar-brand (DB dev sudah ada `pro-article-1` di PROFESSIONAL dan MAIN) → detail butuh `brand` agar deterministik. |
| Data dev saat ini: 4 artikel PUBLISHED milik PROFESSIONAL (PPh Final UMKM, Monthly Closing, Payroll, Bookkeeper) + fixture tes (Pro Article 1 PUBLISHED, Main Article 1/Dup & Pro Article 3 DRAFT). MAIN punya 0 PUBLISHED. | Blog grup akan langsung berisi 4 artikel profesional setelah agregasi; fixture draft tidak boleh muncul di publik. Tidak ada seeder baru. |
| FE admin sudah punya pola lengkap: `AdminFormShell`, `PageHeader`, `EmptyState`, `StatusBadge`, `DeleteButton`, `FormSection/FormGrid/Field/FormActions/NativeSelect`, `ImageField` (upload media library via `uploadLibraryFile`), actions `clients.ts`/`team.ts` dengan zod + revalidatePath/Tag; `apiFetch`/`apiFetchList`, `getPublicList` (revalidate 60 + tag). | Form admin Users & Articles dibuat dari komponen yang sama; tidak ada komponen upload kedua. |
| FE publik: rute di `src/app/(site)/[locale]/...`; `lib/chapters.ts` (CHAPTER_SLUGS + CHAPTER_NAMES) untuk memetakan brand ke halaman; nav/footer dari dictionary en/id; sitemap statis (`app/sitemap.ts`); belum ada rute `/blog`, belum ada tipe Article, belum ada komponen kartu artikel. | Batch 4 menambah 2 rute publik + kartu/komponen, entri nav/footer, dictionary, sitemap + JSON-LD, styling konten `.article-content` di globals. |
| Sidebar sekarang (`components/admin/app-sidebar.tsx`): shadcn Sidebar, header logo + pill "Admin", Dashboard tanpa label, grup Portal (Brands, Clients, + Team via concat hack untuk SUPER_ADMIN), Inbox (Leads), Library (Media); footer kartu user + Sign out; default collapsible offcanvas, tanpa `SidebarRail`. Topbar: SidebarTrigger + `AdminTopbarTitle` + `UserMenu` (View site, Sign out). | Batch 5 mengganti concat hack dengan `sectionsForRole(role)`, menambah grup Admins + Change password, mengaktifkan `collapsible="icon"` + rail, menambah "Change password" di UserMenu, dan melengkapi map judul topbar. |

## Schema

**Tanpa migrasi di BE maupun FE.** Tabel yang dipakai sudah ada: `users` (name, email, password_hash, role, product_id, status, token_version, must_change_password, last_login_at), `password_reset_tokens`, `articles`, `products`. Tidak ada kolom/enum/index baru; `.down` tidak ada.

## Surface map

| Surface | Siapa | Login? |
|---|---|---|
| `/admin/login` | semua | tidak (sudah ada) |
| `/admin/reset-password/[token]` | siapa pun yang memegang link reset | tidak |
| `/admin/account/password` | SUPER_ADMIN, PRODUCT_ADMIN | ya |
| `/admin/users`, `/admin/users/new`, `/admin/users/[id]` | SUPER_ADMIN | ya |
| `/admin/articles`, `/admin/articles/new`, `/admin/articles/[id]` | SUPER_ADMIN (semua brand), PRODUCT_ADMIN (brand sendiri) | ya |
| `/[locale]/blog`, `/[locale]/blog/[slug]` | publik | tidak |

## Access matrix

| Aksi | Anon | PRODUCT_ADMIN | SUPER_ADMIN |
|---|---|---|---|
| Baca `/blog` & detail artikel PUBLISHED | ✅ | ✅ | ✅ |
| Lihat artikel DRAFT/ARCHIVED | ❌ | hanya brand sendiri | semua brand |
| CRUD artikel | ❌ | brand sendiri (lainnya 403; create dipaksa brand sendiri) | semua brand |
| CRUD admin users / reset-link | ❌ | ❌ (404/403) | ✅ (tidak bisa ubah role/status diri; tidak bisa menonaktifkan SUPER_ADMIN aktif terakhir) |
| Ganti password sendiri | ❌ | ✅ | ✅ |
| Reset password via link | ✅ (token valid, sekali pakai, 24 jam) | ✅ | ✅ |

## API

**Dipakai ulang tanpa perubahan (Batch 1):**
- `POST /api/auth/login`, `GET /api/auth/me`, `GET/PATCH /api/auth/me`
- `POST /api/auth/change-password` (body `{currentPassword, newPassword}` → data `{token, user}`)
- `GET /api/auth/reset-password/:token` → `{valid, expiresAt}`; `POST /api/auth/reset-password` (body `{token, newPassword}`)
- `GET/POST /api/admin/users`, `GET/PATCH /api/admin/users/:id`, `POST /api/admin/users/:id/reset-link` → `{token, expiresAt}` (token mentah sekali)
- `GET/POST/PUT/DELETE /api/admin/articles` (+ `?all=true&productId=…&status=…&search=…`)

**Perubahan BE (Batch 2, `articleService` + `articleController` + validator):**
- `GET /api/public/articles` (X-Product wajib): bila `req.product.code === 'MAIN'` → semua artikel `status='PUBLISHED'` lintas brand, include `product{id,code,name}` + `author{id,name}`, urut `publishedAt DESC, createdAt DESC`. Brand produk lain tetap hanya `productId = req.product.id AND PUBLISHED`.
- `GET /api/public/articles/:slug?brand=CODE` (X-Product wajib): produk brand → hanya artikel brand itu; MAIN → bila `brand` ada, resolve product by code (uppercase) dan cari slug di produk tsb (404 kalau tidak ada); tanpa `brand` → prefer artikel MAIN published, lalu bila tepat satu match pakai itu, selain itu pilih yang paling baru `publishedAt`. Validator query baru `brand: z.string().trim().max(50).optional()`.
- **Server-derived fields (tidak pernah dari body):** `authorId` = `req.user.id` saat create; `productId` = hasil scope (`PRODUCT_ADMIN` dipaksa brandnya); `publishedAt` diisi server saat status `PUBLISHED` (null bila bukan); `passwordHash`, `tokenVersion`, `mustChangePassword` dari server; reset token digenerate server dan tidak pernah disimpan/di-log mentah.

## Frontend

### Batch 1 — Admin users & password (FE only)

Rute baru:
- `src/app/(admin)/admin/(auth)/reset-password/[token]/page.tsx` + layout minimal (mirror layout login) — validasi token server-side; form new password + confirm (min 8); sukses → kartu "Password updated" + link ke login; token invalid/expired → kartu pesan + link login.
- `src/app/(admin)/admin/(protected)/account/password/page.tsx` — form current password, new password, confirm; action server `changeOwnPassword` memanggil BE lalu `setToken(newToken)` (sesi tetap hidup, sesi lain invalid); error `INVALID_CURRENT_PASSWORD` dipetakan jelas.
- `src/app/(admin)/admin/(protected)/users/page.tsx` — tabel: inisial/avatar, nama+email, role badge, brand (atau "—"), status, last login, aksi Edit + Generate reset link (ikon KeyRound). Filter: search + role + status (form GET / pill) seperti pola Clients.
- `users/new/page.tsx` — form: nama, email, password awal (min 8; tombol generate password acak opsional di client), role (SUPER_ADMIN/PRODUCT_ADMIN), brand select (muncul saat PRODUCT_ADMIN, wajib), status (ACTIVE/DISABLED).
- `users/[id]/page.tsx` — edit nama/role/brand/status; email read-only; untuk akun sendiri field role/brand/status disabled + hint; tombol **Generate reset link** → dialog menampilkan URL `${SITE_URL}/admin/reset-password/<token>`, `expiresAt`, tombol Copy, catatan "tampil sekali, berlaku 24 jam, link lama tidak berlaku"; link lama di-invalidate BE saat generate baru.
- Komponen: `UserForm` (client), `ResetLinkDialog`/`ResetLinkButton` (client, menyimpan hasil action di state), `CopyField`. Actions `actions/users.ts` (`createUser`, `updateUser`, `createResetLink`), `actions/password.ts` (`changeOwnPassword`, `requestPasswordReset`).
- Login pertama (A3): action `login` redirect ke `/admin/account/password?first=1` bila `user.mustChangePassword`; banner kuning di dashboard bila `mustChangePassword` masih true.
- `UserMenu` ditambah item "Change password" → `/admin/account/password` (item "Admins" di sidebar masuk Batch 5; link sidebar bisa menyusul).

### Batch 2 — Articles backend gap (BE only)

- Edit `src/services/articleService.ts` (`listPublishedArticles(product, opts)`, `getPublishedArticleBySlug(product, slug, brandCode?)`), `src/controllers/articleController.ts` (pakai `req.product` objek, baca `req.query.brand`), `src/validators/article.ts` (query detail).
- Perluas `tests/articles.test.ts`: MAIN list = gabungan PUBLISHED lintas brand (draft/archived hidden) + `product.code` ada; brand list hanya miliknya; detail MAIN by slug tanpa brand & dengan `?brand=PROFESSIONAL`; slug duplikat lintas brand deterministic; brand query salah → 404; X-Product wajib 400.
- Tanpa migrasi; tidak menyentuh admin endpoint.

### Batch 3 — Articles admin FE

- Tipe `Article` + `ArticleAuthor` di `lib/types.ts`; `actions/articles.ts` (create/update/delete + revalidateTag `articles` + revalidatePath `/en/blog`,`/id/blog`, article detail, `/en`,`/id`).
- Halaman `/admin/articles` (list: cover thumb 16:9, title + slug, brand chip, status badge, publishedAt, aksi Edit/Delete; filter brand pills khusus SUPER_ADMIN + status pill + search; empty state), `new`, `[id]`.
- `ArticleForm` (client): title, slug (auto-slugify dari title sampai user edit manual; pattern lowercase-hyphen), excerpt (textarea, max 1000, counter), content (textarea HTML; hint tag yang didukung; BE men-sanitize via `sanitizeArticleContent`), cover image via `ImageField` `aspect="cover"` (opsional), brand (select SUPER_ADMIN / read-only PRODUCT_ADMIN), status (`DRAFT`/`PUBLISHED`/`ARCHIVED` + keterangan publish otomatis set publishedAt).
- `ImageField` ditambah varian `aspect="cover"` (preview 16:9), reuse `uploadLibraryFile`.

### Batch 4 — Halaman publik Blog/Articles

- Tipe & loader `src/lib/articles.ts` + `src/content` bila perlu: `loadBlogArticles()` memakai `getPublicList<Article>("/articles?limit=50")` (X-Product MAIN) dengan tag `articles`; filter brand di halaman list via `?brand=CODE` (in-memory dari respons, karena MAIN sudah mengembalikan semua brand); detail memakai fetch publik `GET /public/articles/:slug?brand=CODE` (X-Product MAIN, tag `articles`, revalidate 60) — `notFound()` bila 404.
- Rute: `src/app/(site)/[locale]/blog/page.tsx` (hero eyebrow/title/lead, filter pill All/Professional/Manpower/Hospitality, grid kartu artikel 2–3 kolom, empty state "Articles coming soon"/error state graceful) dan `blog/[slug]/page.tsx` (hero: brand chip, title, excerpt, tanggal format locale, cover image; konten HTML tersanitasi via `dangerouslySetInnerHTML` dengan class `.article-content`; author; kartu CTA brand di bawah + sidebar "More from this brand"? minimal: CTA brand card; tombol back to Articles).
- Kartu artikel: cover (`mediaUrl`, fallback bidang brand bila null), brand chip berwarna (dot/aksen brand seperti admin), judul, excerpt, tanggal, link "Read article" → detail dengan `?brand=<CODE>`, dan tautan brand → halaman brand (`/{locale}/{chapterSlug}`) sesuai A1. Mapping `PROFESSIONAL→professional`, `MANPOWER→manpower`, `HOSPITALITY→hospitality` via `lib/chapters.ts`; artikel `MAIN` tanpa CTA brand (tampil chip "Sigma Talenta Group").
- Detail CTA: blok "Need help from Sigma Professional? Explore Sigma Professional →" href `/{locale}/professional` (bila brand; MAIN → CTA ke `/contact` atau tanpa CTA).
- Nav/footer/dictionary en+id: `nav.blog` EN "Articles"/ID "Artikel" (A4), link di header desktop/mobile + footer; metadata title/description per locale, OpenGraph, JSON-LD `BlogPosting` di detail; `app/sitemap.ts` tambah `/blog` + entri artikel PUBLISHED (try/catch → fallback tanpa artikel bila API gagal).
- Styling `.article-content` di `globals.css` (h2/h3, p, ul/ol, a, blockquote, strong, gambar) light+dark.

### Batch 5 — Sidebar & menu akun dirapikan

- `components/admin/app-sidebar.tsx`: ganti struktur jadi `sectionsForRole(role)`:
  - **Overview**: Dashboard (`/admin`, LayoutDashboard)
  - **Portal**: Articles (`/admin/articles`, Newspaper), Brands (`/admin/chapters`, Puzzle), Clients (`/admin/clients`, Building2), Team (`/admin/team`, Users — SUPER_ADMIN)
  - **Inbox**: Leads (`/admin/leads`, Mail)
  - **Library**: Media (`/admin/media`, Images)
  - **Administration**: Admins (`/admin/users`, ShieldCheck — SUPER_ADMIN), Change password (`/admin/account/password`, KeyRound — semua role)
- Semua item memakai `NavLink` yang sama (isActive + tooltip + `aria-current`); `<Sidebar collapsible="icon">` + `<SidebarRail />` sesuai docs shadcn; label grup/heading konsisten; perilaku collapse desktop (ikon + tooltip) dan mobile offcanvas; tema gelap sidebar tetap.
- Footer sidebar: kartu identitas ringkas (avatar inisial, nama, email, role · brand) + tombol Sign out; tidak menduplikasi link yang sudah ada di UserMenu.
- `UserMenu`: tambah "Change password" (KeyRound) di atas Sign out.
- `AdminTopbarTitle`: tambah `users` → "Admins", `articles` → "Articles", `account` → "Account"; judul `/admin/account/password` → "Account" / "Change password".

## Seed content

Tidak ada seeder baru. Artikel publik yang ada di dev DB (4 PUBLISHED PROFESSIONAL) dipakai untuk verifikasi `/blog`; artikel QA dibuat lewat admin lalu dihapus. Tidak ada fallback hard-coded untuk blog (empty state bila tabel kosong).

## Batches

| Batch | Isi | Acceptance criteria | Review stop |
|---|---|---|---|
| 1 | Admin users + reset password + change password (FE) | SUPER_ADMIN bisa list/create/edit admin + generate reset link; link valid membuka halaman reset & set password baru lalu bisa login; PRODUCT_ADMIN ditolak dari `/admin/users`; ganti password sendiri sukses dan sesi tetap jalan; login pertama redirect ke ganti password (A3) | ✅ berhenti untuk review |
| 2 | Articles backend gap | Tes BE baru lulus: MAIN list agregasi semua brand PUBLISHED + product, draft/archived hidden, brand list scoped, detail dengan/tanpa `brand`, brand salah 404; seluruh suite BE hijau; live curl membuktikan `/api/public/articles` MAIN berisi 4 artikel PROFESSIONAL | ✅ |
| 3 | Articles admin FE | SUPER_ADMIN melihat semua brand + filter; PRODUCT_ADMIN hanya artikel brandnya, brand terkunci, create dipaksa brandnya; upload cover → `/uploads/...` (atau R2); draft tidak tampil di API publik | ✅ |
| 4 | Halaman publik Blog/Articles | `/en/blog` & `/id/blog` menampilkan artikel PUBLISHED semua brand, filter brand, CTA ke halaman brand benar; detail render konten tersanitasi + CTA; draft tidak muncul; empty state bila kosong; nav/footer/sitemap/JSON-LD; mobile+dark OK | ✅ |
| 5 | Sidebar & menu akun tidy | Semua item/grup sesuai role (Admins hanya SUPER_ADMIN, Change password semua), collapse ikon+rail jalan, mobile offcanvas, topbar title benar, UserMenu ada Change password; tsc/lint/build hijau | ✅ |

## Verification

- BE: `npm run typecheck`; `npm test` (pretest recreate + migrate + seed test DB); `npm run build`; live curl `/api/public/articles` dengan `X-Product: MAIN` & `PROFESSIONAL`.
- FE: `npx tsc --noEmit`, `npm run lint`, `npm run build`; uji browser di `next dev` (3001) + build produksi (`next start -p 3201`) dengan cookie token SUPER_ADMIN & PRODUCT_ADMIN (Manpower/Professional).
- Skenario browser Batch 1: buat admin baru (PRODUCT_ADMIN Manpower) → generate reset link → buka link di tab incognito → set password baru → login dengan password baru; ganti password sendiri → tetap login (cookie token baru) → logout → login password baru; akun lama token invalid; self-demote/disable diri ditolak UI+API; `LAST_SUPER_ADMIN` tampil sebagai error yang jelas.
- Skenario Batch 4: `/en/blog` hits 4 artikel PROFESSIONAL + (QA article dibuat lalu dihapus); draft fixtures tidak tampil; filter brand; klik kartu → detail `?brand=PROFESSIONAL`; CTA "Explore Sigma Professional" → `/en/professional`; `/id/blog` label Indonesia; cek mobile 390 + dark.
- Semua data/akun/artikel/media QA dibersihkan setelah verifikasi; tidak ada commit tanpa diminta.

## Risks

| Risiko | Mitigasi |
|---|---|
| Reset link hanya tampil sekali (raw token tidak disimpan) | UI menampilkan link + tombol Copy di dialog selama state hidup; catatan jelas; admin bisa generate ulang (link lama otomatis invalid). |
| Slug artikel bisa sama antar-brand (`(product_id, slug)`) | Link dari kartu/detail selalu menyertakan `?brand=CODE`; resolver MAIN deterministik (prefer MAIN lalu terbaru); dokumentasi di plan & tes. |
| Ganti password mengganti `tokenVersion` | Action server langsung `setToken(res.data.token)` agar sesi aktif tidak ter-logout; tes ganti password → tetap di halaman admin. |
| Salah edit akun sendiri / super admin terakhir | UI men-disable role/brand/status akun sendiri; error `CANNOT_MODIFY_SELF` & `LAST_SUPER_ADMIN` dipetakan ke pesan manusiawi. |
| Artikel HTML disimpan dari admin | BE sudah men-sanitize via `sanitizeArticleContent`; FE render HTML tersanitasi dalam `.article-content`. |
| Upload lokal vs R2 | Memakai `uploadLibraryFile` + media library yang sama; R2 aktif otomatis saat `STORAGE_*` terisi di deployment. |
| Fixture dev (Main Article 1, Pro Article 1, dll.) | Hanya ada di DB dev; semua draft tidak muncul di publik; QA artikel dihapus setelah tes. |

## Status pelaksanaan

| Batch | Status | Bukti |
|---|---|---|
| 1 — Admin users & password | **selesai** | File baru: `actions/users.ts` (+`createUser`,`updateUser`,`createResetLink`), `actions/password.ts` (`changeOwnPassword` → `setToken` token baru, `submitPasswordReset`), `components/admin/{user-form,reset-link-button,change-password-form,reset-password-form}.tsx`, halaman `users`, `users/new`, `users/[id]`, `account/password`, `(auth)/reset-password/[token]` (+layout); patch `actions/auth.ts` (redirect first-login), `user-menu.tsx` (+Change password), dashboard banner `mustChangePassword`, `app-sidebar.tsx` (grup Administration: Admins [SUPER_ADMIN] + Change password), `admin-topbar-title.tsx` (+Admins/Articles/Account), `proxy.ts` (izinkan `/admin/reset-password/*` tanpa cookie). Verifikasi browser (dev 3001): SUPER_ADMIN buat admin "QA Brand Admin" (PRODUCT_ADMIN Manpower) → row muncul dengan role BRAND ADMIN/brand Sigma Manpower; tombol Reset link → dialog menampilkan URL `http://localhost:3001/admin/reset-password/<token>` + expiry 24 jam + Copy; buka link tanpa cookie → halaman "Choose a new password" (valid until …) → submit → "Password updated" → login dengan password baru sukses; link dipakai ulang / token palsu → "This link is invalid or expired"; ganti password sendiri: current salah → alert "Current password is incorrect.", current benar → redirect `?saved=1` + banner hijau, dashboard tetap bisa diakses (cookie token baru), logout → password lama gagal ("Invalid email or password."), password baru berhasil; admin baru (mustChangePassword=true) login → redirect `/admin/account/password?first=1` + banner kuning welcome, dashboard menampilkan banner "still using an initial password" + tombol Change password; PRODUCT_ADMIN: sidebar tanpa Admins/Team, `/admin/users` → HTTP 404; SUPER_ADMIN edit diri sendiri: role/status disabled + hint "You cannot change your own role.", email read-only; edit admin QA rename → tersimpan; filter search/role/status bekerja. UI nits diperbaiki (aksi tabel inline, input password full-width, field reset disusun vertikal). `npm run build` sukses, `tsc` 0 error, `lint` 0 warning, BE `typecheck` OK. Semua akun QA + reset token + audit QA dihapus dari DB dev (users kembali 5). |
| 2 — Articles backend gap | **selesai** | Tanpa migrasi. `articleService.ts`: `listPublishedArticles(product {id, code}, opts)` → MAIN = semua PUBLISHED lintas brand (include `product{id,code,name}` + `author{id,name}`, urut `publishedAt DESC, createdAt DESC`), brand lain tetap `productId = req.product.id`; `getPublishedArticleBySlug(product, slug, brandCode?)` → MAIN resolve `?brand=` (case-insensitive, product lookup), tanpa brand prefer artikel MAIN lalu match terbaru; brand portal menolak `brand` lain (404). `articleController.ts` kirim product object + baca `req.query.brand`; `validators/article.ts` tambah `articlePublicDetailQuerySchema`; `routes/public/articles.ts` validasi query detail. Tes: `tests/articles.test.ts` +3 tes (MAIN list agregasi + product info + draft/archived hidden + brand list scoped; X-Product wajib 400; detail lintas brand tanpa/dengan `?brand` termasuk lowercase, brand salah/unknown 404, brand portal scoped & brand lain 404). Bukti: `npm run typecheck` OK, `npm test` 13 file / 70 tes lulus, `npm run build` OK; live curl `GET /api/public/articles?limit=100` X-Product MAIN → 200 count 5 (semua PUBLISHED, codes PROFESSIONAL; first: when-to-hire-bookkeeper, payroll-pph21-bpjs, monthly-closing-checklist); `GET /api/public/articles/pph-final-umkm-2026` MAIN → 200 product PROFESSIONAL; `?brand=PROFESSIONAL` → 200 PROFESSIONAL; `?brand=MANPOWER` → 404; tanpa X-Product → 400. |
| 3 — Articles admin FE | **selesai** | File baru: `actions/articles.ts` (`createArticle`, `updateArticle` tanpa productId, `deleteArticle`, revalidate tag `articles` + `/en/blog`,`/id/blog`), `components/admin/article-form.tsx` (title + auto-slug pakai `slugify`, slug manual lock, brand select SUPER_ADMIN/create atau read-only saat edit & PRODUCT_ADMIN, excerpt, cover via `ImageField aspect="cover"`, HTML body, status, publishedAt info), halaman `articles`, `articles/new`, `articles/[id]`; `lib/types.ts` (`ArticleStatus`, `Article`); `image-field.tsx` varian cover (preview 16:9); sidebar Portal + Articles (Newspaper); edit page 403/404 → notFound (juga di `clients/[id]`). Verifikasi browser (dev 3001): SUPER_ADMIN `/admin/articles` melihat 8 artikel seed + pill brand (All brands/Group/Hospitality/Manpower/Professional) + filter status PUBLISHED → 5 row + filter brand Professional → 6 row; buat artikel PUBLISHED brand Manpower "QA Article Manpower: Payroll Outsourcing 101" (auto-slug `qa-article-manpower-payroll-outsourcing-101`, upload cover 16:9 → `/uploads/.../qa_cover.png`) → row muncul (Sigma Manpower, PUBLISHED, tanggal terisi), API publik MAIN langsung memuatnya (count 6, product MANPOWER); buat artikel DRAFT brand default Group (`qa-draft-group-article`) → muncul di admin, TIDAK muncul di API publik; edit artikel QA → status ARCHIVED → hilang dari API publik (publishedAt jadi —), brand read-only tanpa select; PRODUCT_ADMIN Manpower: list hanya artikel brandnya (tanpa pill brand), form baru tanpa select brand + box read-only "Sigma Talenta Manpower", create → tersimpan brand MANPOWER (API MAIN product MANPOWER; PROFESSIONAL tidak memuatnya), buka URL edit artikel PROFESSIONAL langsung → halaman 404 (bukan 500). UI nits: tabel actions sejajar inline, thumbnail 80x48 & judul max 15rem → tidak ada overflow horizontal (scrollWidth == clientWidth 1103), container overflow-x-auto. `npm run build` sukses, `tsc` 0, `lint` 0. Cleanup: 3 artikel QA dihapus via API, `qa_cover.png` dihapus dari media (articles 8, qa media 0). |
| 4 — Blog publik | **selesai** | File baru: `lib/articles.ts` (`loadBlogArticles`, `loadBlogArticle`, `articleBrand`, `articleHref` dengan `?brand=CODE`, `formatArticleDate`), `components/sections/article-card.tsx` (cover 16:9 atau emblem brand watermark, brand chip, tanggal, judul, excerpt clamp-3, "Read article" → detail, CTA brand → halaman brand), halaman `blog/page.tsx` (hero eyebrow/judul/lead, pill filter All + 3 brand via `?brand=CODE`, grid 3 kolom, empty state + tombol brand, error state) dan `blog/[slug]/page.tsx` (header hero-grid-light, brand chip + tanggal, `<time>`, excerpt, byline author, cover, konten HTML tersanitasi `.article-content`, CTA card "{brand}" → `/{locale}/{chapterSlug}`, JSON-LD BlogPosting + breadcrumb, metadata article + canonical, 404 bila tidak ada). Patch: dictionary en/id (`nav.blog` Articles/Artikel + 14 key `blog.*`), `lib/chapters.ts` (`PRODUCT_CODE_TO_CHAPTER`, `chapterSlugForProductCode`), header `NAV` (+/blog antara About & Contact, mobile otomatis), footer Company + Articles, `app/sitemap.ts` async (+`/blog` + entri artikel PUBLISHED per locale, fallback try/catch), `globals.css` `.article-content` (h2/h3/h4, p/li, ul/ol, a, strong, blockquote, img, hr, code; light+dark). Verifikasi build produksi (`next start -p 3201`): `/en/blog` 200 → 5 kartu PUBLISHED PROFESSIONAL (fixture DRAFT/ARCHIVED tidak tampil), nav Home/Explore/About/Articles/Contact, card first links detail `?brand=PROFESSIONAL` + brand CTA `/en/professional`; `?brand=MANPOWER` → empty state "Articles coming soon", `?brand=PROFESSIONAL` → 5 kartu; detail `pph-final-umkm-2026?brand=PROFESSIONAL` → chip Sigma Professional, tanggal, konten terbaca, CTA "Explore Sigma Professional" → `/en/professional`, JSON-LD BlogPosting ada; `/id/blog` → "Catatan praktis dari brand kami", "Baca artikel", pill "Semua brand", nav Beranda/Tentang/Artikel/Kontak; `/id/blog/...` CTA "Lihat Sigma Professional" → `/id/professional`; `/sitemap.xml` memuat `/en|id/blog` + 10 URL artikel. E2E admin→publik: buat artikel PUBLISHED Manpower via admin di 3201 (upload cover) → `/en/blog` langsung 6 kartu dengan chip Sigma Manpower + cover `/uploads/...`, kartu CTA → `/en/manpower`, detail `?brand=MANPOWER` menampilkan h2/strong/list/blockquote + CTA "Explore Sigma Manpower" → `/en/manpower`; hapus via admin → blog kembali 5 kartu. Screenshot desktop/mobile 390/dark mode diperiksa (tanpa overflow; kontras dark OK). `npm run build` sukses, `tsc` 0, `lint` 0. Cleanup: artikel QA + media `qa_cover.png` dihapus (articles 8, qa media 0). |
| 5 — Sidebar & menu akun tidy | **selesai** | `app-sidebar.tsx` ditulis ulang: `sectionsForRole(role)` → Overview (Dashboard), Portal (Articles, Brands, Clients, Team [SUPER_ADMIN]), Inbox (Leads), Library (Media), Administration (Admins [SUPER_ADMIN], Change password [semua]); `<Sidebar collapsible="icon">` + `<SidebarRail />`; header/logo + pill Admin + footer card dengan varian collapse (emblem `h-5`, avatar `size-8`, teks hidden, tombol Sign out ikon `size-8` aria-label/title), NavLink konsisten (`isActive`, tooltip, `aria-current`), footer identitas ringkas + Sign out; `UserMenu` berisi View site, Change password, Sign out; `AdminTopbarTitle` sudah memetakan users→Admins, articles→Articles, account→Account (+ sub Password/New/Edit). Verifikasi browser (dev 3001): SUPER_ADMIN groups/items persis Overview[Dashboard], Portal[Articles,Brands,Clients,Team], Inbox[Leads], Library[Media], Administration[Admins,Change password]; rail ada; klik trigger → state collapsed, lebar container 48px, menu button 32×32, label grup opacity 0, header/footer collapsed benar, hover item "Articles" menampilkan tooltip "Articles"; klik rail → kembali expanded 256px; menu akun menampilkan View site / Change password / Sign out (via klik pointer CDP); judul topbar: /admin/users → Admins, /admin/users/new → Admins / New, /admin/account/password → Account / Password, /admin/articles/new → Articles / New; mobile 390 buka sheet (`[data-mobile=true]`, lebar 293px) → semua grup + footer tampil tanpa overflow, screenshot diperiksa; PRODUCT_ADMIN Manpower → Portal tanpa Team, Administration hanya Change password, topbar "Clients". `npm run build` sukses, `tsc` 0, `lint` 0. Semua batch 1–5 selesai; token QA scratch dihapus. |
