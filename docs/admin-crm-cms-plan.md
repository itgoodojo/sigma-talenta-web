# Rencana CRM & CMS Admin Sigma Talenta Group (v1.1)

Status: **Semua batch wajib C1–C4 dan M1–M5 selesai (30 Des 2026). C5 (email auto-reply/notifikasi) ditunda atas keputusan owner (30 Des 2026).**
Repo frontend: `/home/popdev/Documents/2026/dev/sigma/sigma-talenta-web` (branch `dev`, produk `MAIN`).
Repo backend: `/home/popdev/Documents/2026/dev/sigma/sigma-talenta-api` (Express + Sequelize + PostgreSQL, multi-product).
Tanggal: 29 Desember 2026.

Dokumen ini memisahkan dua hal yang selama ini sama-sama disebut "CMS":

- **CRM** (Customer Relationship Management) — pengelolaan kontak/lead dari form Contact Us dan follow-up-nya.
- **CMS** (Content Management System) — pengelolaan konten portal: artikel, brand, klien, tim, media, dan pengaturan situs.

Tujuan akhir bukan menyalin seluruh Zoho, melainkan membangun CRM internal + CMS internal yang cukup untuk
tiga brand Sigma Talenta, sepenuhnya di dalam admin ini.

## 1. Keputusan yang dikunci (29 Des 2026)

| # | Keputusan owner |
|---|---|
| D1 | **CRM dibangun 100% internal di admin ini.** Tidak ada integrasi ke Zoho CRM atau layanan CRM eksternal; tujuan owner adalah memiliki CRM sendiri. |
| D2 | Status pipeline: **NEW → CONTACTED → QUALIFIED → PROPOSAL → CLOSED (won/selesai) / LOST**; **SPAM** tetap ada sebagai status arsip yang disembunyikan dari board. Status lama tidak di-remap (CLOSED diperlakukan sebagai selesai/menang). |
| D3 | Ruang lingkup CMS fase ini: **Site Settings** (kontak/alamat/social links), **Artikel SEO + jadwal publish + preview draft**, **Media metadata** (alt/folder/search), lalu **revisi artikel**. Page builder penuh, FAQ/layanan terstruktur, newsletter, dan role tambahan ditunda. |

## 2. Asumsi

- **A1** — Owner lead (assignee) memakai user admin yang sudah ada (`SUPER_ADMIN` / `PRODUCT_ADMIN`);
  belum ada role baru "Sales". `PRODUCT_ADMIN` hanya boleh menugaskan user di produknya sendiri atau
  `SUPER_ADMIN`; `SUPER_ADMIN` boleh lintas brand. Batch C1–C4 tidak menyentuh sistem role/auth.
- **A2** — Pengiriman email (auto-reply ke pengunjung dan notifikasi internal) **belum** ada di backend:
  `sigma-talenta-api/package.json` tidak punya dependency mailer. Fitur ini masuk batch opsional C5
  setelah provider dipilih (SMTP/Brevo/Resend). Sampai itu, admin memakai `mailto:`/`wa.me` dan template
  balasan yang bisa disalin.
- **A3** — Halaman publik tetap memakai konstanta/dictionary sebagai fallback bila API/Site Settings
  kosong atau gagal saat build; nilai dari CMS menimpa fallback saat tersedia.
- **A4** — Semua perubahan schema/API dilakukan di repo `sigma-talenta-api`; repo `sigma-talenta-web`
  hanya memakai endpoint. Endpoint publik baru tetap melewati `resolveProduct`/`requireProductAccess`
  dan tidak membocorkan `ipAddress`/`userAgent`.
- **A5** — Tidak ada perubahan copy publik di luar yang diperlukan untuk fitur (mis. label consent
  EN/ID). Copy baru ditandai DRAFT dan menunggu persetujuan owner sebelum dianggap final.
- **A6** — Bukti tiap batch dicatat di `docs/review/crm-cms/` dan `Status pelaksanaan` di
  dokumen ini; panduan admin (`src/content/admin-guide.json` + PDF) ikut diperbarui setiap batch yang
  menambah menu admin.

## 3. Kondisi sekarang (fakta terverifikasi + implikasi)

### 3.1 CRM / Contact Us

| Fakta terverifikasi | Implikasi |
|---|---|
| `sigma-talenta-api/src/models/Lead.ts` + migrasi `20261222100003-create-leads.js`: kolom `product_id`, `lead_type_id`, `name`, `email` (nullable), `whatsapp`, `message`, `details` JSONB, `status` (CHECK `NEW/CONTACTED/QUALIFIED/CLOSED/SPAM`), `admin_note`, `source_url`, `user_agent`, `ip_address`. Default scope menyembunyikan `ip_address`/`user_agent`. | Fondasi ada, tetapi belum ada owner, prioritas, tags, follow-up, consent, UTM, atau riwayat aktivitas. `admin_note` tunggal akan tertimpa; perlu tabel aktivitas append-only. |
| `leadService.ts` `createLead`: validasi `details` mengikuti `lead_types.field_schema`, normalisasi WhatsApp, **duplicate suppression 60 detik** per product+type+WhatsApp, honeypot ditangani controller, rate limit publik 5 submit/10 menit per IP (`routes/public/leads.ts`). | Jalur submit sudah aman untuk dipakai ulang; tambahan consent/UTM harus lewat validator yang sama dan tidak mengubah perilaku honeypot/duplikat. |
| `GET /admin/leads` sudah mendukung query `status`, `leadTypeCode`, `search`, `dateFrom`, `dateTo`, `productId`, `all` (`leadController.ts`, `leadService.ts`). Pencarian mencakup name/email/whatsapp/details, **belum** kolom `message`. | Sebagian filter/export tidak butuh backend baru; FE hanya belum menampilkan filter tanggal/type/brand. Pencarian isi pesan butuh perubahan query backend. |
| `PATCH /admin/leads/:id` hanya menerima `status` + `adminNote`; `DELETE` hanya untuk scope `all` (SUPER_ADMIN). Update/delete tercatat audit (`UPDATE`/`DELETE`, entity `Lead`). | Penambahan field CRM harus mengubah validator, service, dan tipe FE sekaligus. Pola audit yang ada bisa dipertahankan. |
| `LeadType` + CRUD backend `/admin/lead-types` sudah ada (`routes/admin/leadTypes.ts`, validator `leadTypeCreateSchema`), termasuk validasi `fieldSchema` dan proteksi delete bila sudah dipakai. `GET /public/lead-types` juga sudah ada. | Form builder tahap C4 tidak perlu tabel/endpoint lead type baru; cukup halaman admin + form publik dinamis yang membaca `fieldSchema`. |
| FE: `leads/page.tsx` hanya search + filter status; `leads/[id]/page.tsx` menampilkan kontak, `form answers`, message, `sourceUrl`, form status + satu textarea `adminNote`; `app-sidebar.tsx` belum punya badge NEW; dashboard hanya `leads.NEW`/`total` (`statsService.ts`). | Menu "Leads" masih terasa kotak masuk, belum CRM. Sidebar badge dan timeline detail adalah quick win terbesar. |
| Form publik `src/components/contact-form.tsx` memakai field tetap (name/email/WhatsApp/company/interest/message), `interest` enum hard-coded 4 nilai, dan `actions/leads.ts` selalu mengirim `leadTypeCode: "GENERAL_CONTACT"`. Seed MAIN (`20261222000101-seed-main-portal-content.js`) mendefinisikan lead type GENERAL_CONTACT dengan field company + interest. | `fieldSchema` sudah cocok dengan form saat ini, tetapi UI belum bisa mengelola/menambah lead type. Interest tidak perlu diubah pada batch backend; form dinamis masuk C4. |
| Seed MANPOWER (`20261225000002-seed-manpower-lead-type.js`) punya lead type `MANPOWER_CONTACT` milik product MANPOWER. `requireProductAccess` membatasi scope produk; `PRODUCT_ADMIN` hanya produknya. | Perubahan Lead tidak boleh merusak lead type brand lain; semua endpoint baru wajib scope-aware dan diuji untuk MAIN + MANPOWER/PRODUCT_ADMIN. |
| `sigma-talenta-api/package.json` tidak memuat dependency email (nodemailer/Brevo/Resend). | Auto-reply/notifikasi email tidak bisa dijanjikan di C1–C4; masuk C5 opsional setelah keputusan provider. |
| `AuditLog`/`/admin/audit-logs` sudah ada dan dipakai `recordEntityAudit` untuk Lead update/delete. | Aktivitas per-lead sebaiknya tabel terpisah (`lead_activities`) karena audit log global bukan timeline yang nyaman dibaca per lead. |

### 3.2 CMS / konten

| Fakta terverifikasi | Implikasi |
|---|---|
| Menu admin (`app-sidebar.tsx`): Dashboard, Articles, Brands, Clients, Team, Leads, Media, Activity, Users, Panduan. Role hanya `SUPER_ADMIN` dan `PRODUCT_ADMIN`. | Fondasi CMS internal sudah nyata (bukan sekadar CRUD kosong), tetapi belum ada Site Settings, revisi, penjadwalan, atau media metadata. |
| `Article` (`models/Article.ts`, migrasi `20260909000003-create-articles.js` + `add-article-translations`): title/titleId, excerpt/excerptId, content/contentId, coverImage, status DRAFT/PUBLISHED/ARCHIVED, publishedAt, productId, authorId. Form admin: Tiptap, tab EN/ID, cover, status. | SEO field, jadwal publish, preview draft, dan riwayat revisi belum ada. Kolom `publishedAt` sudah ada sehingga scheduling bisa memakai `publishedAt` + filter publik, tanpa status baru. |
| `LandingPage` (`models/LandingPage.ts`) sudah punya `content` JSONB, SEO fields (seoTitle, seoDescription, canonicalUrl, ogTitle, ogDescription, ogImage, robotsIndex), status, publishedAt; admin route `/admin/pages` ada di backend. `Faq`, `Service`, `Industry` juga punya model + route admin, **tetapi tidak ada halaman admin di sigma-talenta-web**. `CHAPTER_SERVICES` di portal masih hard-coded (`src/lib/chapters.ts`). | Belum semua entitas backend perlu diekspos di portal. Landing pages/FAQ/services adalah kandidat batch CMS lanjutan; jangan dicampur ke batch Site Settings/Artikel tanpa keputusan owner (D3). |
| `Media` (`models/Media.ts`): fileName, fileKey, mimeType, size, url, productId, uploaderId. Backend list media sudah menerima `search`, FE hanya menampilkan grid + upload + delete, tanpa folder/alt/copy URL. | Menambah altText/folder perlu migrasi kolom dan PATCH admin; search sudah didukung backend. |
| Kontak publik masih konstanta di `contact/page.tsx` (`CONTACT_EMAIL`, `CONTACT_PHONE_DISPLAY`, `CONTACT_PHONE_TEL`), `about/page.tsx`, home `page.tsx`, dan `src/lib/schema.ts`; alamat/copy ada di dictionary `footer`/`contact`. | Site Settings CMS harus menjadi sumber nilai ini dengan fallback konstanta; JSON-LD schema juga harus ikut membaca settings. |
| `article-form.tsx` belum punya field SEO/OG/schedule/preview; list artikel sudah punya filter brand/status/search dan badge EN·ID. | Batch M2 cukup menambah field + action + halaman preview; list hanya perlu kolom/label jadwal. |
| Panduan admin bersumber dari `src/content/admin-guide.json` + PDF `public/docs/panduan-admin-sigma-talenta.pdf` (regenerate via `npm run pdf:guide`); `docs/ADMIN-CONSOLE.md` mendokumentasikan modul. | Setiap batch yang menambah menu/route admin wajib memperbarui JSON panduan, regenerate PDF, dan `docs/ADMIN-CONSOLE.md`. |

## 4. Permukaan & matriks akses

### 4.1 Peta permukaan

| Permukaan | Siapa | Auth | Catatan |
|---|---|---|---|
| `/en/contact`, `/id/contact` — form kontak | Visitor | publik | Submit `POST /public/leads`; nanti menampilkan consent + UTM hidden. |
| `/admin/leads` | SUPER_ADMIN, PRODUCT_ADMIN | login admin | Daftar lead ter-scope product; ditambah filter, badge, export. |
| `/admin/leads/[id]` | SUPER_ADMIN, PRODUCT_ADMIN | login admin | Detail lead + timeline aktivitas + owner/priority/tags/follow-up. |
| `/admin/lead-types` (baru, C4) | SUPER_ADMIN, PRODUCT_ADMIN | login admin | Form builder memakai API `/admin/lead-types` yang sudah ada. |
| `/admin/settings` (baru, M1) | SUPER_ADMIN, PRODUCT_ADMIN (write produk sendiri) | login admin | Site Settings MAIN: kontak, alamat, social links. |
| `/admin/articles`, `/admin/articles/[id]` | SUPER_ADMIN, PRODUCT_ADMIN | login admin | Ditambah SEO, jadwal, preview, revisions (M2/M4). |
| `/admin/media` | SUPER_ADMIN, PRODUCT_ADMIN | login admin | Ditambah alt/folder/search/copy URL (M3). |
| `/api` (Express) | sesuai guard masing-masing | token admin / publik | Semua endpoint admin baru memakai `authMiddleware`, `requireRole(...)`, `requireProductAccess`. |

### 4.2 Matriks akses per batch

| Aksi | Visitor | PRODUCT_ADMIN | SUPER_ADMIN |
|---|---|---|---|
| Submit contact + consent/UTM | ya | — | — |
| Lihat/sunting lead produk sendiri | tidak | ya | ya (semua produk) |
| Assign owner / ubah status-priority-tags | tidak | hanya lead produknya; owner user produknya atau SUPER_ADMIN | semua |
| Tambah aktivitas (note/call/email/WA/task) | tidak | lead produknya | semua |
| Hapus lead | tidak | tidak | ya |
| Export CSV | tidak | lead produknya saja | semua produk |
| Kelola lead types/form | tidak | produknya + global read | semua |
| Baca Site Settings publik | ya | — | — |
| Ubah Site Settings | tidak | produknya | semua |
| Artikel SEO/jadwal/preview/revisi | tidak | artikel produknya | semua produk |

## 5. Schema & migrasi (backend `sigma-talenta-api`)

Semua migrasi baru mengikuti pola repo: Sequelize migration (`migrations/<tanggal>-<nama>.js`) dengan `up` dan `down`
yang benar-benar bisa rollback; model di `src/models/`; tidak ada perubahan destruktif pada data lama.

### 5.1 CRM — migrasi `20261229000001-crm-foundation.js`

Perubahan tabel `leads` (semua kolom baru nullable atau punya default sehingga lead lama tetap valid):

| Kolom | Tipe | Keterangan |
|---|---|---|
| `owner_id` | UUID NULL, FK `users(id)` ON DELETE SET NULL | Admin penanggung jawab; default NULL. |
| `priority` | VARCHAR(10) NOT NULL DEFAULT `'NORMAL'`, CHECK `LOW/NORMAL/HIGH/URGENT` | Prioritas kerja. |
| `tags` | TEXT[] NOT NULL DEFAULT `{}` | Label bebas untuk segmentasi. |
| `follow_up_at` | TIMESTAMPTZ NULL | Tenggat follow-up; dipakai untuk daftar due/overdue. |
| `last_contacted_at` | TIMESTAMPTZ NULL | Diisi server saat status pertama kali menjadi CONTACTED atau aktivitas kontak dicatat. |
| `first_response_at` | TIMESTAMPTZ NULL | Diisi server saat status pertama keluar dari NEW. |
| `consent_at` | TIMESTAMPTZ NULL | Diisi server saat submit publik dengan `consent: true`. |
| `tracking` | JSONB NOT NULL DEFAULT `{}` | UTM: `{ source, medium, campaign, content, term, referrer }` (validasi panjang). |

Perubahan CHECK status: `NEW`, `CONTACTED`, `QUALIFIED`, `PROPOSAL`, `CLOSED`, `LOST`, `SPAM`.
Tidak ada remap data; `CLOSED` tetap dianggap selesai/menang di UI, `SPAM` disembunyikan dari board default.
Index baru: `(product_id, owner_id)`, `(product_id, follow_up_at)`, `(product_id, priority)`.
`admin_note` dipertahankan untuk kompatibilitas baca; data lama dengan `admin_note` disalin menjadi satu
`lead_activities` bertipe NOTE saat migrasi (actor NULL, `created_at = updated_at`).

Tabel baru `lead_activities`:

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | UUID PK | UUID v4 dari model. |
| `lead_id` | UUID NOT NULL FK `leads(id)` ON DELETE CASCADE | Append-only; hapus lead ikut hapus riwayat. |
| `actor_id` | UUID NULL FK `users(id)` ON DELETE SET NULL | System/legacy = NULL. |
| `type` | VARCHAR(20) NOT NULL CHECK `NOTE/CALL/EMAIL/WHATSAPP/TASK/STATUS/SYSTEM` | `STATUS`/`SYSTEM` dibuat server. |
| `body` | TEXT NULL | Isi catatan/pesan; max 5000 divalidasi di validator. |
| `meta` | JSONB NOT NULL DEFAULT `{}` | Mis. `{from, to}` untuk STATUS, nama template. |
| `created_at` | TIMESTAMPTZ NOT NULL DEFAULT NOW() | Tanpa `updated_at` (immutable). |

Index: `(lead_id, created_at)`, `(actor_id)`.

Down: drop `lead_activities`, drop kolom/index baru, kembalikan CHECK status lama (hanya aman setelah
memastikan tidak ada baris berstatus PROPOSAL/LOST; langkah pre-check di migrasi down).

### 5.2 CMS — Site Settings, migrasi `20261229000002-site-settings.js`

Tabel `site_settings`:

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | UUID PK | |
| `product_id` | UUID NOT NULL UNIQUE FK `products(id)` ON DELETE CASCADE | MAIN portal memakai baris product MAIN; brand lain bisa memakai barisnya sendiri. |
| `contact_email` | VARCHAR(255) NULL | fallback ke konstanta FE bila NULL. |
| `contact_phone` | VARCHAR(50) NULL | nomor tampil; normalisasi link `tel:` di FE. |
| `contact_address_en` / `contact_address_id` | TEXT NULL | alamat dwibahasa. |
| `social_links` | JSONB NOT NULL DEFAULT `[]` | array `{label, url}` maks 10, URL https/http. |
| `updated_by` | UUID NULL FK `users(id)` ON DELETE SET NULL | |
| `created_at`, `updated_at` | TIMESTAMPTZ | |

Seed MAIN dengan nilai saat ini (email `solutions@sigma-talenta.com`, telepon `0817-7080-9009`, alamat dari
dictionary footer, social links dari footer) — idempotent `ON CONFLICT (product_id) DO NOTHING`.

### 5.3 CMS — Artikel SEO & jadwal, migrasi `20261229000003-article-seo-scheduling.js`

Tambahan kolom `articles`: `seo_title` VARCHAR(255), `seo_title_id` VARCHAR(255),
`seo_description` TEXT, `seo_description_id` TEXT, `og_image` VARCHAR(500), `preview_token` VARCHAR(64)
UNIQUE NULL. Penjadwalan memakai `published_at` yang sudah ada (status PUBLISHED + `published_at` di masa
depan = terjadwal; query publik menambahkan `published_at <= NOW()`). `seo_title` fallback ke title,
`seo_description` fallback ke excerpt; kolom ID nullable untuk fallback EN.

### 5.4 CMS — Media metadata, migrasi `20261229000004-media-metadata.js`

Tambahan kolom `media`: `alt_text` VARCHAR(255) NULL, `folder` VARCHAR(100) NOT NULL DEFAULT `'general'`,
`tags` TEXT[] NOT NULL DEFAULT `{}`. Index `(product_id, folder)`.

### 5.5 CMS — Revisi artikel, migrasi `20261229000005-article-revisions.js`

Tabel `article_revisions`: `id` UUID PK, `article_id` UUID NOT NULL FK `articles(id)` ON DELETE CASCADE,
`editor_id` UUID NULL FK `users(id)` ON DELETE SET NULL, `snapshot` JSONB NOT NULL (title/titleId/slug/
excerpt/excerptId/content/contentId/coverImage/status/publishedAt/seo fields/ogImage), `created_at`.
Index `(article_id, created_at DESC)`. Retensi: simpan 20 revisi terakhir per artikel; revisi lebih lama
dibersihkan saat update baru (bukan cron).

## 6. API (backend)

Semua endpoint baru mengikuti pola controller → service → validator zod dan mencatat audit untuk perubahan
data admin. Field server-derived (actor, product scope, firstResponseAt, lastContactedAt, consentAt, timestamps)
tidak pernah diambil dari body request.

### 6.1 CRM (Batch C1–C3)

- `GET /admin/leads` — tambah query `ownerId`, `priority`; `dateFrom`/`dateTo`/`leadTypeCode`/`search`/`productId`/`all`
  sudah ada. `search` diperluas ke `message` (ILIKE) dan `details` seperti sekarang.
- `GET /admin/leads/:id` — response menyertakan `owner` (`id,name,email`), `activities` (urut naik
  `created_at`, dibatasi 100 terbaru; jika lebih, endpoint aktivitas terpisah), dan field CRM baru.
- `PATCH /admin/leads/:id` — body zod: `{ status?, ownerId?, priority?, tags?, followUpAt?, note? }`.
  - `status` berubah → update status; append aktivitas `STATUS` meta `{from,to}`; set `first_response_at` bila
    masih NULL dan status baru bukan NEW; set `last_contacted_at` bila status baru CONTACTED.
  - `note` → append `lead_activities` tipe NOTE (tidak menimpa `admin_note`).
  - `ownerId` → validasi user aktif sesuai scope produk lead (atau SUPER_ADMIN). `ownerId: null` melepas owner.
  - `followUpAt` → ISO date/null.
- `POST /admin/leads/:id/activities` — body `{ type: 'NOTE'|'CALL'|'EMAIL'|'WHATSAPP'|'TASK', body, meta? }`;
  append aktivitas; `type` STATUS/SYSTEM ditolak.
- `GET /admin/leads/export.csv` — filter sama dengan list; scope sama; kolom: created_at, name, email,
  whatsapp, company, interest, message, status, priority, owner, tags, follow_up_at, source_url, consent_at,
  utm_source/medium/campaign. Escape formula CSV (`= + - @` diberi prefix `'`), batas 10.000 baris; audit `EXPORT`.
- `GET /admin/stats` — `leads` ditambah `byStatus` (map), `overdueFollowUps`, `newThisWeek`, `withoutOwner`;
  struktur lama `total`/`NEW` dipertahankan.
- `POST /public/leads` — tambah opsional `consent` boolean dan `utm` object `{source,medium,campaign,content,term}`
  (string max 100/200); server menyimpan `consent_at` bila consent true dan `tracking`. Honeypot/rate limit/
  duplicate suppression 60 detik tidak berubah; duplikat mengembalikan lead lama tanpa menimpa data.
- Lead types: endpoint `/admin/lead-types` + `/public/lead-types` sudah ada; Batch C4 hanya memakai tanpa
  perubahan kontrak (bila perlu tambah `description`/field label di public response, dicatat di C4).

### 6.2 CMS (Batch M1–M4)

- `GET /public/site-settings` (X-Product) — subset publik: contact email/phone/address EN/ID, social links.
- `GET /admin/site-settings` / `PUT /admin/site-settings` — zod: email valid, phone 8–50, address max 1000,
  social links max 10 `{label max 60, url http(s)}`; scope produk; audit `UPDATE` entity `SiteSetting`;
  FE memanggil `revalidatePath` setelah simpan.
- `GET /public/articles` / `GET /public/articles/:slug` — filter `published_at <= NOW()` (artikel
  terjadwal tidak tampil lebih awal); `GET /public/articles/preview/:token` mengembalikan artikel apa pun
  statusnya untuk token valid (rate limit, noindex).
- `POST /admin/articles/:id/preview-token` — membuat/mengembalikan token preview (rotasi opsional);
  `PATCH/POST /admin/articles` menerima kolom SEO + `publishedAt` (ISO) + `status`; jadwal = status PUBLISHED
  dengan `publishedAt` masa depan.
- `GET /admin/articles/:id/revisions`, `POST /admin/articles/:id/revisions/:revisionId/restore` — list snapshot
  dan restore (membuat revisi baru dari kondisi saat ini sebelum menerapkan snapshot).
- `PATCH /admin/media/:id` — update `altText`, `folder`, `tags`; `GET /admin/media` sudah menerima `search`,
  tambah filter `folder`; `PATCH` mencatat audit UPDATE Media.
- Landing pages/FAQ/Service/Industry: **tidak diubah** di plan ini; endpoint backend yang sudah ada tidak
  diekspos ke admin portal sampai ada batch keputusan terpisah.

## 7. Frontend (`sigma-talenta-web`)

### 7.1 CRM

- `src/app/(admin)/admin/(protected)/leads/page.tsx`: kolom tambahan Owner/Priority/Follow-up; filter
  search (termasuk pesan), status, tanggal (from/to), lead type, brand (SUPER_ADMIN), priority; tombol
  Export CSV; badge NEW di sidebar (`app-sidebar.tsx`); tampilan mobile tidak overflow.
- `src/app/(admin)/admin/(protected)/leads/[id]/page.tsx`: layout 2 kolom; panel Contact, Message, Form
  answers, Source/UTM/Consent; panel Follow-up dengan form owner, priority, tags, follow-up date, pipeline
  status; timeline aktivitas + composer (NOTE/CALL/EMAIL/WHATSAPP/TASK) dan quick action template
  WhatsApp/email (copy + mailto/wa.me); `Danger zone` tetap SUPER_ADMIN.
- `src/components/admin/lead-*.tsx` baru (client) untuk form follow-up, timeline, priority badge; reuse
  `StatusBadge`, `PageHeader`, `Table`, `SimplePagination`, `FormSection`, `DeleteButton`.
- `src/app/(admin)/admin/(protected)/leads/board` (Batch C3): tampilan kanban per status (kolom NEW,
  CONTACTED, QUALIFIED, PROPOSAL, CLOSED, LOST; SPAM terpisah), drag/select mengubah status via PATCH,
  daftar overdue follow-up; toggle List/Board.
- `src/app/(admin)/admin/(protected)/lead-types/` (Batch C4): list + form lead type memakai API yang ada;
  editor fieldSchema (`key`, `label`, `type`, `required`, `maxLength`, `options`) dengan preview; hanya
  SUPER_ADMIN/PRODUCT_ADMIN sesuai scope; proteksi delete mengikuti pesan backend.
- `src/components/contact-form.tsx` + `src/actions/leads.ts` (Batch C4): ambil lead type aktif dari
  `GET /public/lead-types` (fallback GENERAL_CONTACT + field saat ini bila API gagal), render field dinamis,
  tambah checkbox consent (link privacy policy) dan hidden UTM dari query string (source/medium/campaign/
  content/term); tetap kirim honeypot `website`.
- `src/app/(admin)/admin/(protected)/page.tsx`: tile leads menampilkan NEW + overdue/without owner;
  ringkasan kecil pipeline; tetap memakai `apiFetch` existing.

### 7.2 CMS

- `src/app/(admin)/admin/(protected)/settings/page.tsx` (M1): form Site Settings MAIN (email, telepon,
  alamat EN/ID, social links repeatable); sidebar group "Portal" dapat item "Site Settings".
- `src/lib/site-settings.ts` (M1): fetch settings publik dengan fallback konstanta saat ini; dipakai
  `contact/page.tsx`, `about/page.tsx`, home `page.tsx`, `src/lib/schema.ts`, dan footer/contact copy yang
  relevan. Konstanta lama tetap sebagai fallback, bukan dihapus.
- `src/components/admin/article-form.tsx` (M2): tab SEO (meta title/description EN/ID, OG image via
  `ImageField`), field jadwal publish (datetime-local, ditampilkan sebagai WIB), tombol Preview draft
  (buat token lalu buka `/en/blog/preview/[token]` atau endpoint preview sesuai rute yang diputuskan),
  indikator "scheduled" pada list artikel.
- `src/app/(admin)/admin/(protected)/articles/[id]/page.tsx` (M2/M4): panel revisi (list waktu + editor,
  restore dengan konfirmasi), preview link.
- `src/app/(admin)/admin/(protected)/media/page.tsx` (M3): search box, filter folder, edit alt/folder
  per item (modal/inline), tombol Copy URL; upload form tetap.
- `src/lib/types.ts`: tipe `Lead`, `LeadActivity`, `LeadOwnerRef`, `Article` (SEO/schedule), `Media`
  (alt/folder/tags), `SiteSettings`; semua field baru opsional/nullable agar data lama tetap valid.
- `src/content/admin-guide.json` + `npm run pdf:guide` + `docs/ADMIN-CONSOLE.md`: update tiap batch yang
  menambah route/menu (Leads baru, Settings, form builder, artikel SEO/revisi, media).

## 8. Batch kerja (berhenti untuk review tiap batch)

| Batch | Isi | Kriteria selesai (verifiable) | Stop |
|---|---|---|---|
| **C1 — CRM backend foundation** | Migrasi `crm-foundation`, model Lead/LeadActivity, validator, service, controller, route; query/filter/search/export/stats; endpoint activities; public consent/UTM. | Migrasi up→down→up di DB scratch; `npm run typecheck`; test backend (`npm test`); curl: PATCH lead mengubah owner/priority/tags/followUp + menambah activity STATUS/NOTE; scope PRODUCT_ADMIN vs SUPER_ADMIN; search message; export CSV escape + scope; public POST menyimpan consent/tracking; `ip_address`/`user_agent` tidak muncul di response default. | ya |
| **C2 — Admin Contacts UI** | List leads (filter tanggal/type/brand/priority, export, kolom owner), sidebar badge NEW, detail timeline + form follow-up + quick actions, dashboard metrik. | Build hijau; browser QA 1440/390: filter & export berfungsi, badge NEW = jumlah NEW, detail menampilkan timeline/owner/priority/follow-up, tambah activity tersimpan & tampil, role PRODUCT_ADMIN hanya lead produknya, tanpa overflow; a11y label/fokus. | ya |
| **C3 — Pipeline board & tugas** | Halaman board (Kanban) + drag/select status, overdue follow-up view, toggle List/Board. | Status berubah via board tersimpan (PATCH) dan tercatat activity; SPAM tidak tampil di board; overdue view menampilkan follow_up_at lewat hari ini; keyboard dapat memindahkan status; responsive 1440/390; build/lint/tsc hijau. | ya |
| **C4 — Form builder & contact dinamis** | Halaman `/admin/lead-types` (list/create/edit fieldSchema), kontak publik membaca `/public/lead-types` (fallback GENERAL_CONTACT), consent + UTM. | Lead type baru bisa dibuat & submit lewat form dinamis; field required/options divalidasi; GENERAL_CONTACT lama tetap berfungsi; consent wajib dan tersimpan; UTM query string tersimpan; PRODUCT_ADMIN hanya melihat tipe produknya + global; build/lint/tsc hijau + QA browser. | ya |
| **M1 — Site Settings CMS** | Migrasi `site_settings` + seed MAIN; API admin/public; halaman `/admin/settings`; FE memakai settings dengan fallback di contact/about/home/schema/footer. | Ubah email/telepon/alamat/social di admin → halaman publik & JSON-LD berubah setelah revalidate; kosong/API mati → fallback lama tetap tampil; PRODUCT_ADMIN hanya produknya, SUPER_ADMIN semua; audit tercatat; build/lint/tsc hijau + QA browser. | ya |
| **M2 — Artikel SEO, jadwal, preview** | Migrasi kolom SEO + preview token; endpoint preview publik; filter `published_at <= NOW()`; form SEO/jadwal/preview di admin + badge scheduled. | Artikel dengan publishedAt masa depan tidak muncul di `/en/blog` sebelum waktunya, muncul di preview token; meta title/description/OG dipakai di halaman publik; SEO kosong fallback ke title/excerpt; build/lint/tsc hijau + QA browser. | ya |
| **M3 — Media metadata** | Migrasi alt/folder/tags; PATCH media; filter/search/folder di admin; edit alt/folder + copy URL. | Simpan alt/folder mengubah data & tampil di list; search/folder filter bekerja; copy URL menyalin URL publik; scope produk & audit; build/lint/tsc hijau + QA browser. | ya |
| **M4 — Revisi artikel** | Migrasi `article_revisions`; API list/restore; panel revisi di edit artikel; retensi 20. | Setiap update artikel menambah snapshot; restore mengembalikan isi lama dan membuat snapshot baru dari kondisi sebelum restore; list revisi 20 terakhir; cascade delete saat artikel dihapus; build/lint/tsc hijau + QA browser. | ya |
| **C5 (opsional) — Email notifikasi & auto-reply** | Pilih provider email; auto-reply ke visitor + notifikasi internal admin. Tidak ada integrasi CRM eksternal. | Menunggu keputusan provider email; env baru tidak mencetak secret; email terkirim di staging. | ya |
| **M5 (opsional) — Role editorial & approval** | Role tambahan Author/Editor/approval workflow. | Menunggu keputusan owner; butuh audit auth di kedua repo. | ya |

Catatan urutan: C1 → C2 → C3 → C4 → M1 → M2 → M3 → M4 adalah urutan rekomendasi. Batch C5/M5 tidak
dikerjakan tanpa keputusan eksplisit. Bila owner ingin CMS dulu, M1 boleh dijalankan setelah C1 tanpa
mengubah batch lain.

## 9. Verifikasi & bukti

- Backend (`sigma-talenta-api`): `npm run typecheck`; `npm test` (pretest membuat DB test & migrasi);
  untuk tiap migrasi: `sequelize-cli db:migrate`, `db:migrate:undo`, lalu `db:migrate` lagi di DB scratch;
  curl matrix per role (`SUPER_ADMIN` semua produk, `PRODUCT_ADMIN` produk sendiri, tanpa token 401);
  cek tidak ada `ip_address`/`user_agent` di response lead default; test CSV escape formula & batas baris.
- Frontend (`sigma-talenta-web`): `npx tsc --noEmit`, `npm run lint` (target 0 error), `npm run build`
  hijau; preview `npx next start -p 3002` (cek port `:3001` milik repo lain dulu); QA browser 1440/390
  dengan `document.visibilityState === "visible"`, `scrollWidth <= clientWidth`, `errors: []`;
  cek keyboard/fokus, aria-label/aria-current, mode gelap, role guard lewat user yang sesuai.
- Bukti tiap batch: `docs/review/crm-cms/README.md` (angka ukur + screenshot) dan `Status pelaksanaan`
  di dokumen ini; panduan admin JSON + PDF + `docs/ADMIN-CONSOLE.md` diperbarui bila ada menu baru.
- Regresi wajib: form kontak publik + lead type brand lain (MANPOWER_CONTACT), halaman publik
  EN/ID, Lottie/navbar tidak tersentuh, admin login/force-password-change tetap bekerja.

## 10. Status pelaksanaan

| Batch | Status | Bukti |
|---|---|---|
| C1 — CRM backend foundation | **selesai** | `docs/review/crm-cms/README.md`: migrasi `20261229000001-crm-foundation` (transaksi + NOT VALID/VALIDATE) up→down→up + backfill admin_note OK; `npm run typecheck` & `npm run build` OK; `npm test` 13 file / 82 test lulus; API-GUIDE diperbarui |
| C2 — Admin Contacts UI | **selesai** | `docs/review/crm-cms/README.md` §C2: list filter/export/badge/pipeline, detail timeline/owner/priority/tags/follow-up/quick actions; QA browser 1440/390 lolos; `tsc`/`lint`/`build` hijau; endpoint `assignable-owners` ditambah di backend (tanpa migrasi baru) |
| C3 — Pipeline board & tugas | **selesai** | `docs/review/crm-cms/README.md` §C3: board 6 kolom + SPAM hidden, move via dropdown keyboard & drag/drop tersimpan + tercatat activity, overdue view; 1440/390 lolos; backend `overdue=true` + test (83 test lulus), tanpa migrasi baru |
| C4 — Form builder & contact dinamis | **selesai** | `docs/review/crm-cms/README.md` §C4: `/admin/lead-types` list/new/edit + preview + validasi + preview global read-only; form publik dinamis + consent wajib + UTM; QA 1440/390 lolos; backend 86 test lulus; tanpa migrasi baru |
| M1 — Site Settings CMS | **selesai** | `docs/review/crm-cms/README.md` §M1: migrasi `20261229000002-site-settings` + seeder MAIN (scratch up/down/up OK), API public/admin + audit UPDATE SiteSetting, `/admin/settings` + sidebar, FE Contact/footer/About/Home/brand/JSON-LD fallback; QA 1440/390 + fallback kosong lolos; backend 14 file / 89 test lulus |
| M2 — Artikel SEO, jadwal publish, preview draft | **selesai** | `docs/review/crm-cms/README.md` §M2: migrasi `20261229000003-article-seo-scheduling` (scratch up/down/up OK), SEO EN/ID + OG image, filter `publishedAt <= NOW()`, token preview idempotent + endpoint noindex/rate-limit, admin form jadwal WIB + SEO + Preview draft + badge Scheduled, halaman preview noindex, metadata/JSON-LD publik dengan fallback; backend 14 file / 92 test lulus; QA 1440/390 lolos |
| M3 — Media metadata | **selesai** | `docs/review/crm-cms/README.md` §M3: migrasi `20261229000004-media-metadata` (scratch up/down/up OK), PATCH `altText/folder/tags` + audit UPDATE Media + scope, search nama file/alt/folder + filter folder + `GET /admin/media/folders`, admin Edit details + Copy URL publik, QA 1440/390 & clipboard lolos; backend 15 file / 93 test lulus |
| M4 — Revisi artikel | **selesai** | `docs/review/crm-cms/README.md` §M4: migrasi `20261229000005-article-revisions` (scratch up/down/up OK; FK cascade/set null + index `(article_id, created_at DESC)`), GET revisions + POST restore (snapshot pre-update, snapshot pre-restore, audit `restoredFromRevisionId`, retensi 20, cascade delete), panel Revision history + konfirmasi restore + banner, fix overflow grid 390; backend 15 file / 95 test lulus; QA 1440/390 lolos |
| C5 — Email notifikasi & auto-reply (opsional) | ditunda | keputusan owner 30 Des 2026: ditunda dulu, tidak ada provider email |
| M5 — Role editorial & approval (opsional) | **selesai** | `docs/review/crm-cms/README.md` §M5: migrasi `20261229000006-article-review-workflow` (scratch up/down/up OK; backfill APPROVED, CHECK tervalidasi, 2 index), role EDITOR/AUTHOR product-scoped, workflow submit/withdraw/review/approve/request-changes + audit metadata, guard backend & layout/sidebar role-aware, form artikel author draft-only, panel Review status, badge/filter review, Users role baru; backend 16 file / 98 test lulus; QA 1440/390 lolos |

## 11. Risiko & mitigasi

| Risiko | Mitigasi |
|---|---|
| Perubahan Lead/LeadType merusak submit brand lain (`MANPOWER_CONTACT`, product PROFESSIONAL/MANPOWER/HOSPITALITY) | Kolom baru nullable/default; kontrak public `POST /leads` kompatibel; test regresi lead type MANPOWER + scope product; jangan ubah status lama. |
| PII/consent (UU PDP) dan export menyebar data pribadi | `ip_address`/`user_agent` tetap di-exclude default; consent disimpan + copy privacy; export hanya field yang perlu, dibatasi role/scope + audit; tidak mencetak secret. |
| `PRODUCT_ADMIN` bisa melihat/mengubah lead brand lain lewat ownerId/activity/export | Semua endpoint baru memakai `requireProductAccess`/`assertProductInScope`; test negatif lintas produk di C1/C2. |
| Email auto-reply/notifikasi dijanjikan tanpa provider | Dinyatakan eksplisit di A2; masuk C5 setelah keputusan provider; UI C2 hanya mailto/wa.me + template copy. |
| Site Settings memutus build bila API mati | Fallback konstanta lama dipertahankan; endpoint publik dibaca server-side dengan try/catch; QA dengan API dimatikan. |
| Jadwal artikel salah zona waktu | Simpan UTC di DB, tampilkan WIB di admin; query publik `published_at <= NOW()`; test batas waktu. |
| Revisi artikel membengkak | Retensi 20 revisi per artikel; snapshot JSONB; cascade delete; ukur ukuran tabel di QA. |
| Panduan admin/PDF basi setelah menu baru | Setiap batch admin update `admin-guide.json` + `npm run pdf:guide` + `docs/ADMIN-CONSOLE.md`. |
| Scope creep mengejar Zoho (page builder, role, automation) | Batas eksplisit di §1 D3 & daftar opsional; batch baru butuh keputusan owner. |

## 12. Di luar lingkup / ditunda

- Page builder/blok dinamis untuk Home/About/Contact dan landing page publik portal.
- Expose admin untuk `LandingPage`, `Faq`, `Service`, `Industry` ke portal (sudah ada backend; butuh
  keputusan produk terpisah).
- Newsletter/subscriber, analytics konten, automation marketing, integrasi inbox email dua arah.
- Role baru (Author/Editor/Sales) dan approval workflow; perubahan auth kedua repo.
- Migrasi `CHAPTER_SERVICES` hard-coded ke tabel Service per brand.
- Integrasi Zoho CRM/layanan CRM eksternal (tidak diinginkan owner — CRM dibangun internal).
- Zoho Sites/CMS eksternal dan migrasi konten ke platform pihak ketiga.
