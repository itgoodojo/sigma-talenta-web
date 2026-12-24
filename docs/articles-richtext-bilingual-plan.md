# Articles: Rich Text (Tiptap) + Bilingual (EN/ID) — Plan (v1)

Status: **draft untuk review** — belum ada kode yang diubah. Menunggu jawaban 3 pertanyaan (atau "lanjutkan" dengan asumsi default A1–A3).

## Masalah yang dikonfirmasi (audit kode)

| Temuan | Bukti |
|---|---|
| Form admin artikel **belum** memakai rich text editor — masih `<Textarea name="content">` HTML mentah | `src/components/admin/article-form.tsx` (label "Body (HTML)", rows 18, font-mono); `package.json` belum punya `@tiptap/*` sama sekali. |
| Konten artikel seed berupa **plain text** dengan baris kosong (`\n\n`), bukan HTML — di publik jadi satu paragraf panjang | DB: `content` artikel `pph-final-umkm-2026` diawali "The final income tax scheme…\n\nEligibility depends…" tanpa tag; screenshot detail sebelumnya memang tampil satu blok. |
| Sanitizer BE sebenarnya **sudah mengizinkan gambar** di konten | `src/utils/sanitizeContent.ts`: allowedTags berisi `img`, `hr`, `pre`, `code`, `blockquote`, `h2–h4`, list, `a`; img attrs `src/alt/title/width/height`; dites: `<img src="/uploads/...">` dan `https://...` keduanya lolos, `<a href="/en/contact">` lolos, `target="_blank"` dapat `rel="noopener noreferrer"`. Jadi upload gambar di dalam konten **memungkinkan** — sekarang belum ada UI-nya. |
| Artikel **satu bahasa** (satu `title`, satu `excerpt`, satu `content`) | Tabel `articles` (`migrations/20260909000003-create-articles.js`): `title`, `slug`, `excerpt`, `content`, `cover_image`, `status`, `published_at`; tidak ada kolom bahasa. |
| Di publik, `/id/blog/<slug>` menampilkan artikel yang sama dengan isi **Inggris** | `blog/[slug]/page.tsx` memakai `article.title/excerpt/content` langsung; `ArticleCard` & metadata sama. `switchLocalePath` hanya menukar `/en` ↔ `/id` dengan slug sama → artikel tidak 404, tetapi bahasanya tidak ikut berubah. Ini yang terasa janggal saat pindah `/id` → `/en` (atau sebaliknya). |
| Tipe & aksi FE datar | `lib/types.ts` `Article` flat; `actions/articles.ts` mengirim `title/excerpt/content` saja. |

**Kesimpulan**: rich text (Tiptap) + upload gambar langsung di konten + dukungan dua bahasa memang belum ada. Rencana ini menutup ketiganya.

## Decisions locked (dari permintaan)

| # | Keputusan |
|---|---|
| D1 | Editor konten artikel admin memakai **rich text Tiptap**: heading H2/H3, bold, italic, bullet/ordered list, blockquote, link, horizontal rule, undo/redo. |
| D2 | Di dalam konten bisa **upload gambar langsung** (masuk media library → R2 saat prod / `/uploads` saat lokal) dan tampil di editor + halaman publik. |
| D3 | Artikel **tidak terikat satu bahasa**: satu artikel punya versi **English** dan **Bahasa Indonesia** untuk title, excerpt, dan konten; pindah `/id` ↔ `/en` menampilkan bahasa yang sesuai pada artikel yang sama. |
| D4 | Jawaban Q1: **sesuai rekomendasi** — tambah 3 kolom nullable `title_id`, `excerpt_id`, `content_id`; `title`/`excerpt`/`content` tetap English (mengonfirmasi A1). |
| D5 | Jawaban Q2: **sesuai rekomendasi** — fallback per-field ke English di `/id` bila field ID kosong (mengonfirmasi A2). |
| D6 | Jawaban Q3: **sesuai rekomendasi** — artikel seed lama dibiarkan Inggris + fallback, tanpa auto-translate (mengonfirmasi A3). |

## Pertanyaan (maks 3)

**Q1 — Cara menyimpan dua bahasa?**
Rekomendasi: **tambah 3 kolom nullable** `title_id`, `excerpt_id`, `content_id`; kolom `title`/`excerpt`/`content` yang ada tetap menjadi versi **English** (data lama tidak berubah, kompatibel penuh). Alternatif: satu kolom JSONB `translations {en, id}` (lebih fleksibel untuk bahasa ke-3, tapi semua query/serializer/tipe berubah dan data lama harus dimigrasi).
→ default **A1**: kolom EN + kolom ID nullable.

**Q2 — Kalau versi Indonesia belum diisi?**
Rekomendasi: **fallback per-field ke English** — di `/id`, jika `title_id` kosong pakai `title`, dst (halaman tidak pernah kosong/404 saat pindah bahasa; admin diberi penanda "Indonesian missing → English fallback"). Alternatif: wajib isi dua bahasa saat publish (validasi admin), atau sembunyikan artikel di `/id` (justru masalah yang dikeluhkan).
→ default **A2**: fallback per-field ke English.

**Q3 — Artikel seed yang sudah ada (4 PUBLISHED PROFESSIONAL, isi Inggris) bagaimana?**
Rekomendasi: biarkan **bahasa Indonesia kosong → fallback English**; pemilik mengisi terjemahan sendiri lewat admin nanti (tidak ada auto-translate). Alternatif: saya isikan terjemahan Indonesia contoh untuk 4 artikel tersebut sekaligus sebagai demo.
→ default **A3**: biarkan kosong + fallback (tanpa auto-translate).

## Assumptions (bila Q1–Q3 tidak dijawab)

- **A1** Kolom baru nullable `title_id` (VARCHAR 255), `excerpt_id` (TEXT), `content_id` (TEXT); `title`/`excerpt`/`content` = English. (Batch 1)
- **A2** Fallback per-field ke English di `/id` bila field ID kosong; admin menampilkan status kelengkapan bahasa. (Batch 2, 3)
- **A3** Tidak ada auto-translate/seed baru untuk artikel lama. (Batch 1–3)
- **A4** Konten disimpan sebagai **HTML string** (output `editor.getHTML()`), bukan JSON Tiptap — kompatibel dengan kolom `content`/`content_id` yang ada, sanitizer `sanitizeArticleContent`, dan `dangerouslySetInnerHTML` di publik. Gambar disimpan sebagai URL media (bukan base64). (Batch 1–3)
- **A5** Satu `slug` dipakai untuk kedua bahasa (`/en/blog/<slug>` dan `/id/blog/<slug>`); bahasa dipilih dari prefix locale URL, bukan dari slug. `switchLocalePath` yang ada langsung bekerja. (Batch 3)
- **A6** Konten lama yang masih plain text (tanpa tag HTML) dikonversi saat dibaca editor/publik lewat helper `articleBodyHtml()` (escape HTML + pecah `\n\n` jadi `<p>`, `\n` jadi `<br/>`) — tanpa mengubah data DB; begitu diedit & disimpan via Tiptap, tersimpan sebagai HTML biasa. (Batch 2, 3)

## Schema

**Migrasi baru (BE):** `migrations/20261223000004-add-article-translations.js`

| Kolom | Tipe | Null | Keterangan |
|---|---|---|---|
| `title_id` | VARCHAR(255) | ya | Judul Bahasa Indonesia |
| `excerpt_id` | TEXT | ya | Ringkasan Bahasa Indonesia |
| `content_id` | TEXT | ya | Konten HTML Bahasa Indonesia (disanitasi `sanitizeArticleContent`) |

- `up`: `addColumn` ×3. `down`: `removeColumn` ×3 (aditif, aman).
- Tidak ada index/constraint baru (slug tetap unik per `(product_id, slug)`).
- Model `Article`: tambah `titleId`, `excerptId`, `contentId` (Sequelize camelCase → kolom snake_case).
- FE tidak punya database; tipe `Article` ditambah `titleId`, `excerptId`, `contentId` nullable.

## API

**Admin (dipakai ulang, diperluas):**
- `POST/PUT /api/admin/articles`: body menerima `titleId`, `excerptId`, `contentId` (string nullable). `content` dan `contentId` sama-sama lewat `sanitizeArticleContent`; `title` (English) tetap wajib; `titleId` opsional.
- `GET /api/admin/articles` & `GET /api/admin/articles/:id`: respons menyertakan field `*Id` (default Sequelize attributes) untuk form edit.

**Publik (tanpa perubahan endpoint):**
- `GET /api/public/articles` (MAIN agregasi) dan `GET /api/public/articles/:slug?brand=CODE`: respons menyertakan versi EN (`title`, `excerpt`, `content`) **dan** versi ID (`titleId`, `excerptId`, `contentId`). Pemilihan bahasa dilakukan di FE berdasarkan locale URL + fallback per-field (A2). `content`/`contentId` sudah tersanitasi BE.
- Sitemap tetap satu URL per locale per artikel (`/en/blog/<slug>`, `/id/blog/<slug>`) karena keduanya kini menyajikan bahasa yang benar.
- **Server-derived fields tetap:** `authorId` dari sesi, `productId` dari scope/X-Product, `publishedAt` otomatis saat PUBLISHED, sanitasi konten di server.

## Frontend

### Batch 2 — Admin: Tiptap + form dua bahasa

Dependensi baru (pin versi saat install, catat di package.json): `@tiptap/react`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/extension-image`, `@tiptap/extension-link` (jika StarterKit v3 sudah memuat Link, ekstensi link dipakai untuk konfigurasi `openOnClick:false`, `autolink`, rel).

- `components/admin/rich-text-editor.tsx` (client):
  - `useEditor({ extensions: [StarterKit, Image.configure({ allowBase64: false }), Link.configure(...)], content, immediatelyRender: false, onUpdate → onChange(editor.getHTML()) })`.
  - Toolbar ikon (lucide): Undo, Redo, H2, H3, Bold, Italic, Bullet list, Ordered list, Blockquote, Link (dialog input URL + tombol Remove link), Image (pilih file → `uploadLibraryFile` server action → `setImage({ src: url, alt })`), HR, Clear formatting. Tombol aktif menandai `editor.isActive(...)`.
  - Area editor memakai class `article-content min-h-[320px] outline-none` (styling sama dengan publik), container border rounded; placeholder teks kosong.
  - Upload gambar: file input tersembunyi, validasi tipe PNG/JPG/WEBP ≤2 MB (via `uploadLibraryFile` yang sudah ada), indikator "Uploading…", error ditampilkan; gambar masuk ke posisi kursor; bisa dihapus dengan Backspace/Delete seperti node biasa.
- `components/admin/article-form.tsx`:
  - Field bersama di luar tab: **Slug** (auto dari judul English, bisa manual), **Brand** (select SUPER_ADMIN saat create / read-only saat edit & PRODUCT_ADMIN), **Cover image** (`ImageField aspect="cover"`), **Status**.
  - **Tab bahasa** `English` | `Bahasa Indonesia`: masing-masing berisi Title, Excerpt (textarea max 1000), dan `RichTextEditor` (Content). State `contentEn`/`contentId` disimpan di form sehingga berpindah tab tidak menghilangkan isi; hidden input `name="content"` dan `name="contentId"` selalu ada di form (nilai HTML) agar dua bahasa tersimpan sekaligus. Tab ID menampilkan penanda "Indonesian optional — English fallback is shown when empty" + badge kelengkapan (EN/ID terisi).
  - Nilai awal edit: `content`/`contentId` legacy plain text dilewatkan `articleBodyHtml()` dulu sebelum masuk editor (A6).
  - Validasi: Title English wajib; Title/Excerpt/Content ID opsional; slug pattern; excerpt ≤1000; content ≤100000.
- `actions/articles.ts`: schema + payload ditambah `titleId`, `excerptId`, `contentId` (nullable via `optStr`; content ID raw string seperti content EN); create & update mengirim ketiganya.
- `lib/types.ts`: `Article` + `titleId`, `excerptId`, `contentId`.
- `lib/articles.ts`: `articleBodyHtml(content)` (legacy plain text → paragraf aman; HTML asli dibiarkan) dipakai editor + publik.
- `/admin/articles` list: tambah penanda bahasa kecil (mis. chip `EN` / `EN·ID`) di kolom Article supaya admin tahu mana yang sudah dwibahasa.

### Batch 3 — Publik: render rich text + locale

- `lib/articles.ts`: `localizeArticle(article, locale)` → `{ title, excerpt, content }`:
  - `locale === "id"` → pakai `titleId || title`, `excerptId ?? excerpt`, `contentId ?? content` (per-field fallback A2).
  - `locale === "en"` → `title`, `excerpt`, `content`.
  - `articleTitle(article, locale)` helper untuk kartu/list.
- `ArticleCard`: judul & excerpt memakai `localizeArticle` sesuai `locale` (badge brand & CTA brand tetap).
- `blog/page.tsx`: filter & grid memakai kartu ter-lokalisasi (tidak perlu ubah API).
- `blog/[slug]/page.tsx`: `generateMetadata` memakai judul/deskripsi ter-lokalisasi; render konten `localizeArticle(...).content` lewat `articleBodyHtml()` → `dangerouslySetInnerHTML` di `.article-content`; JSON-LD `BlogPosting` ditambah `inLanguage: locale` dan headline/description ter-lokalisasi; canonical & hreflang tetap (slug sama untuk EN/ID, alternates sudah menunjuk kedua locale).
- `globals.css` `.article-content`: **pastikan** styling `img` (rounded, max-width 100%, tinggi auto, margin), `figure`/caption (jika Tiptap membungkus), `pre` tetap terbaca; gambar di dalam konten memakai URL `/uploads/...` (same-origin, sudah diproksikan) atau URL R2 absolut — keduanya lolos sanitizer (terbukti di audit).
- Bahasa switch: tidak perlu komponen baru — `switchLocalePath` di header sudah menukar `/id/blog/<slug>` ↔ `/en/blog/<slug>`; dengan bilingual + fallback, artikel selalu tampil di bahasa yang sesuai.

## Batches

| Batch | Isi | Acceptance criteria | Review stop |
|---|---|---|---|
| 1 | BE bilingual fields | Migrasi `20261223000004` up → down → up sukses di DB lokal; `npm run typecheck`, `npm test` (tes baru: create dengan `titleId/contentId`, tersanitasi, update ID fields, respons publik memuat `*Id`, English tetap jalan; total suite hijau), `npm run build` | ✅ |
| 2 | Admin Tiptap + form dwibahasa | `npm run build`/`tsc`/`lint` hijau setelah install Tiptap; di browser: tulis artikel dengan heading, bold, list, blockquote, link, upload gambar di dalam konten (muncul di editor + tersimpan sebagai `<img src="/uploads/...">`), isi tab EN + ID, simpan → edit ulang kedua bahasa & gambar termuat kembali; artikel lama plain text tampil sebagai paragraf di editor; PRODUCT_ADMIN tetap brand terkunci | ✅ |
| 3 | Publik rich text + locale | `/en/blog/<slug>` vs `/id/blog/<slug>` menampilkan judul/excerpt/konten sesuai bahasa; pindah EN ↔ ID lewat switcher tetap di artikel yang sama; artikel yang ID kosong fallback ke English (tidak kosong/404); konten Tiptap (H2, list, blockquote, link, gambar upload) tampil rapi + gambar 200 di light/dark/mobile; metadata & JSON-LD `inLanguage` benar; `npm run build`/`tsc`/`lint` hijau | ✅ |

## Verification

- BE: `npm run typecheck`, `npm test` (pretest recreate + migrate + seed; migrasi baru ikut teruji), `npm run build`; cek langsung kolom `title_id/excerpt_id/content_id` di DB dev.
- FE: `npx tsc --noEmit`, `npm run lint`, `npm run build`; uji browser `next dev` 3001 + build produksi `next start -p 3201`.
- Skenario Batch 2: buat artikel EN+ID lewat admin dengan Tiptap (H2, bold, bullet list, blockquote, link, 1 gambar inline) → klik Save → buka edit → kedua tab lengkap, gambar tampil; cek API admin mengembalikan HTML ber-`<img src="/uploads/...">`.
- Skenario Batch 3: buka `/en/blog/<slug>` (English) → klik language switcher ke ID → URL `/id/blog/<slug>`, judul/excerpt/isi jadi Bahasa Indonesia; buat artikel hanya English → `/id/blog/<slug>` menampilkan English fallback dengan halaman normal; cek gambar inline di konten 200 (GET img src), tampil di light/dark/mobile; cek `<html lang>`/metadata/JSON-LD; cek `sitemap.xml` tetap memuat kedua locale.
- Cleanup QA: artikel, media, token scratch dihapus; DB dev kembali 8 artikel, media QA 0; tidak ada commit tanpa diminta.

## Risks

| Risiko | Mitigasi |
|---|---|
| Tiptap di Next SSR (hydration/`window`) | `immediatelyRender: false` di `useEditor`; komponen client-only (`"use client"`). |
| Sanitizer BE membuang tag/atribut yang dihasilkan Tiptap | Audit sudah membuktikan allowlist mencakup output Tiptap standar (p, h2-h4, strong, em, ul/ol/li, blockquote, a href/target/rel, img src/alt/width/height, hr, code, pre); gambar relatif `/uploads` & absolut https lolos; tes BE menambah kasus `<img>` inline. |
| Gambar ditempel sebagai base64 membludak & ditolak sanitizer | `Image.configure({ allowBase64: false })` + upload via media library (URL). |
| Konten lama plain text jadi satu paragraf / hilang saat edit | Helper `articleBodyHtml()` mengubah plain text → `<p>` di editor & publik; data DB tidak rusak. |
| Pindah bahasa menampilkan halaman tanpa konten | Fallback per-field ke English (A2) — halaman selalu terisi. |
| Ukuran kolom/traffic dua bahasa | `content_id` TEXT nullable, hanya diisi saat ada terjemahan; payload publik sedikit lebih besar (hanya dua field tambahan) — dapat diterima untuk skala artikel. |
| Migrasi aditif & rollback | `down` hanya drop 3 kolom baru; data EN lama tidak tersentuh. |

## Status pelaksanaan

| Batch | Status | Bukti |
|---|---|---|
| 1 — BE bilingual fields | **selesai** | Migrasi `20261223000004-add-article-translations.js`: `addColumn` `title_id` VARCHAR(255) NULL, `excerpt_id` TEXT NULL, `content_id` TEXT NULL; `down` drop ketiganya. Model `Article`: `titleId`, `excerptId`, `contentId` (camelCase → snake_case). Validator `articleCreateSchema`: `titleId` trim min 1 max 255 nullable, `excerptId` max 1000 nullable, `contentId` max 100000 nullable (`articleUpdateSchema = partial`). Service: create mengisi ketiganya dan men-sanitize `contentId`; update memakai `input.* !== undefined` (bisa clear ke null) + sanitize `contentId`; list/detail publik otomatis menyertakan field baru. Tes `tests/articles.test.ts` +2 (create dwibahasa + sanitize `<script>` terhapus + `<img src="/uploads/...">` dipertahankan, publik PROFESSIONAL & MAIN memuat `titleId/excerptId/contentId`, update clear titleId & ganti contentId, titleId kosong 400 VALIDATION_ERROR; artikel English-only → field ID null). Bukti: migrasi up → undo → up sukses di DB lokal (3 kolom nullable ada, articles 8, ID title 0), `npm run typecheck` OK, `npm test` 13 file / 72 tes lulus, `npm run build` OK; live curl `POST /api/admin/articles` dengan EN+ID → 201 (`titleId`, `contentId` tersanitasi, `img` dipertahankan), `GET /api/public/articles/qa-live-bilingual` PROFESSIONAL & MAIN `?brand=PROFESSIONAL` → 200 memuat kedua bahasa + `product.code=PROFESSIONAL`; cleanup → articles 8, QA 0. |
| 2 — Admin Tiptap + dwibahasa | **selesai** | Dependensi terpasang: `@tiptap/react`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/extension-image`, `@tiptap/extension-link` (semua `^3.35.3`; StarterKit v3 sudah memuat Link → dikonfigurasi lewat `StarterKit.configure({ heading, link })`, tanpa duplikasi ekstensi). File baru `components/admin/rich-text-editor.tsx`: `useEditor({ immediatelyRender:false, extensions:[StarterKit(configure), Image.configure({allowBase64:false})], onUpdate→onChange(getHTML()) })`, `useEditorState` untuk status tombol aktif, toolbar (Undo, Redo, H2, H3, Bold, Italic, Bullet list, Numbered list, Quote, Add link, Insert image, Divider, Clear formatting), dialog Link (`normalizeUrl` tambah https, kosongkan = unset link, `extendMarkRange('link')`), tombol Insert image → hidden file input → `uploadLibraryFile` → `setImage({ src, alt })` (upload ke media library, R2 di prod), indikator uploading + error. `components/admin/article-form.tsx` ditulis ulang: state EN/ID (`title`, `titleId`, `excerpt`, `excerptId`, `content`, `contentId`), 6 hidden input kanonik selalu ada agar kedua bahasa tersubmit apa pun tab aktif, tab `English` / `Bahasa Indonesia (optional)` dengan dot kelengkapan + peringatan "Indonesian fields are empty — /id visitors will see English fallback", editor di-remount per tab dengan state HTML (isi tidak hilang), slug auto dari judul EN, brand select SUPER_ADMIN saat create / read-only saat edit & PRODUCT_ADMIN, cover `ImageField`, status; `lib/article-html.ts` (`articleBodyHtml`: legacy plain text → `<p>` ter-escape, HTML lolos) dipakai editor; `actions/articles.ts` ditambah `titleId/excerptId/contentId` + `normalizeHtml` (kosongkan `<p></p>`, buang trailing empty paragraph, image-only dihitung terisi); `lib/types.ts` `Article` + field ID; list `/admin/articles` dapat badge `EN·ID` / `EN` tanpa overflow (scrollWidth 1103 == clientWidth). Verifikasi browser (dev 3001): dibuat artikel "QA Rich Text Article" — judul EN auto-slug `qa-rich-text-article`, editor EN berisi H2 "Judul Bahasa Inggris", `<strong>tebal</strong>`, bullet list 2 item, gambar inline hasil upload (`/uploads/.../qa_cover.png`) tampil di editor & hidden content memuat `<img>`, link "Kontak kami" → `href=https://example.com target=_blank rel=noopener noreferrer` (input `example.com` dinormalisasi https); tab ID: peringatan fallback tampil saat kosong, diisi title/excerpt/editor (H2, paragraf, bullet list), hidden `contentId` terisi, peringatan hilang; brand Manpower + status PUBLISHED → Save → redirect `?saved=1`, row menampilkan badge `EN·ID`; edit ulang: tab EN memuat kembali H2/bold/list/img/link (1 gambar di editor), tab ID memuat kembali judul/excerpt/konten Indonesia; artikel seed plain-text lama (PPh Final UMKM) terbuka sebagai 4 paragraf (`<p>`), bukan satu blok; PRODUCT_ADMIN Manpower: form tanpa select brand, box read-only "Sigma Talenta Manpower", editor & tab tetap ada; DB tersimpan: `content` & `content_id` HTML bersih (script tidak ada, img & link dipertahankan, trailing `<p></p>` hilang setelah resave); `npm run build` sukses, `tsc` 0, `lint` 0. Cleanup: artikel QA + 2 media `qa_cover.png` dihapus (articles 8, qa media 0). |
| 3 — Publik rich text + locale | **selesai** | `lib/articles.ts`: tambah `localizeArticle(article, locale)` → `{title, excerpt, content}` (untuk `id`: `titleId/excerptId/contentId` bila terisi, fallback per-field ke English; untuk `en`: kolom English). `article-card.tsx` memakai `localizeArticle` untuk judul, excerpt, aria-label (link/CTA/brand chip tetap). `blog/[slug]/page.tsx`: `generateMetadata` memakai judul/deskripsi ter-lokalisasi; halaman memakai `copy = localizeArticle(article, locale)`, render konten via `articleBodyHtml(copy.content)` → `dangerouslySetInnerHTML` di `.article-content`; JSON-LD `BlogPosting` headline/description ter-lokalisasi + `inLanguage: locale`; breadcrumb pakai judul ter-lokalisasi; canonical & hreflang tetap slug sama. `globals.css` `.article-content img` dirapikan (`display:block`, `margin-block`). Verifikasi build produksi (`next start -p 3201`) dengan 2 artikel QA lewat API (bilingual rich text + EN-only + 1 gambar inline `/uploads/.../qa_rich_inline.png`): `/en/blog/qa-bilingual-rich` → h1/lead/H2/strong/list/blockquote/link(`https://example.com/payroll`, `target=_blank`, `rel=noopener noreferrer`) versi Inggris, gambar termuat (`complete true`, `naturalWidth 640`), JSON-LD `headline` EN `inLanguage en`, `<html lang="en">`; `/id/blog/qa-bilingual-rich` → h1 "Artikel Rich Text Dwibahasa QA", lead/H2/list/quote Indonesia, gambar termuat, JSON-LD headline ID `inLanguage id`, `<html lang="id">`; language switcher di header berisi `/en/blog/qa-bilingual-rich` ↔ `/id/blog/qa-bilingual-rich`, klik ID→EN tetap di artikel sama dan h1 berubah ke English; `/id/blog/qa-en-only-fallback` → 200, menampilkan judul/excerpt/isi English (fallback) utuh (6 `<p>`, H2, gambar termuat, bukan 404); kartu daftar `/id/blog` menampilkan judul+excerpt Indonesia "Artikel Rich Text Dwibahasa QA / Ringkasan bahasa Indonesia…" dan fallback EN untuk artikel EN-only (format tanggal Indonesia "24 DESEMBER 2026"), `/en/blog` menampilkan judul English; artikel seed plain-text lama (`pph-final-umkm-2026`) kini ter-render 4 paragraf (bukan satu blok) di `/en` maupun `/id` (fallback EN); mobile 390 tanpa overflow (`docW 390 == winW 390`, gambar 358px); `npm run build` sukses, `tsc` 0, `lint` 0. Cleanup: 2 artikel QA + media `qa_rich_inline.png` dihapus (articles 8, qa 0, media QA 0). |
