# Prompt — Enhance Sigma Talenta Group dengan Lottie (institutional, tenang, interaktif)

> Cara pakai: salin seluruh isi dokumen ini sebagai prompt untuk agent yang bekerja di repo
> `/home/popdev/Documents/2026/dev/sigma/sigma-talenta-web` (portal grup `sigma-talenta.com`,
> produk `MAIN`). Tulis rencana dulu di `docs/lottie-enhancement-plan.md`, kerjakan bertahap, dan
> berhenti tiap batch untuk review owner. Bukti berupa angka ukur + screenshot, bukan deskripsi.

---

## 1. Tujuan

Buat portal grup **Sigma Talenta Group** terasa lebih **premium, hidup, dan interaktif** dengan
Lottie yang **tenang & terarah** — sesuai persona institutional holding (bukan sales page, bukan
situs brand anak). Signature yang diinginkan:

1. **Satu adegan Lottie signature** bertema "satu grup, tiga brand spesialis" (simpul grup +
   3 cabang brand), ditempatkan di section gelap **"Why Sigma Talenta Group"** di home (atau lokasi
   lain yang dijustifikasi di rencana) — garis emerald/blue digambar halus, denyut lembut, tanpa
   putaran cepat.
2. **Kartu 3 brand di home menjadi interaktif**: kartu `ChapterCard` yang sudah ada (Professional /
   Manpower / Hospitality) diberi motif Lottie halus khas masing-masing brand yang bermain saat
   hover/keyboard focus (dan sekali saat masuk viewport di perangkat sentuh), menggantikan/
   melengkapi watermark emblem statis — kartu tetap link, layout & copy tidak berubah.
3. **Fondasi Lottie rapi + 404**: komponen bersama (dynamic import `lottie-web`, JSON terang/gelap,
   reduced-motion → frame statis, pause di luar viewport, `aria-hidden`, tanpa layout shift) dan
   **twin gelap untuk Lottie 404** yang saat ini hanya punya satu palet.

Lottie bukan hiasan di setiap section. Batas: maksimal **3–4 permukaan** di situs publik; setiap
penempatan harus punya alasan yang ditulis di rencana.

---

## 2. Kondisi repo sekarang (fakta terverifikasi)

- Next 16.3.4 App Router, Tailwind v4, React 19, `lottie-web@^5.13.0` **sudah** terpasang. Jangan
  menambah `lottie-react`.
- Satu-satunya Lottie saat ini: halaman 404 — `src/components/not-found-view.tsx` (client):
  - `import lottie from "lottie-web"` + static import `public/lottie/lost-page.json`
    (diamond blue/red/aqua + ring emerald, frame 360×240, loop 120 frame, palet terang saja);
  - `loadAnimation` di dalam `useEffect` (tanpa pause `IntersectionObserver`, tanpa twin gelap,
    komponen 404 ikut membawa `lottie-web` di bundle-nya);
  - dipakai 404 lokal (`(site)/[locale]/not-found.tsx`) dan global 404 (`global-not-found.tsx`
    lewat `GlobalNotFoundContent`), locale dari segmen URL pertama (`/en` / `/id`), judul tab
    di-override setelah 300ms.
- Home publik: `src/app/(site)/[locale]/page.tsx` (server component) — urutan section:
  1) **Hero** (`bg-paper`, `hero-grid-light`) — pernyataan grup di tengah + `SloganLine` + 2 CTA +
     `<ul id="brands">` berisi 3 `<ChapterCard>` (dari `loadChapters()` / `CHAPTER_FALLBACK`) +
     strip fakta (`facts`, 3 kolom);
  2) **Why Sigma Talenta Group** (`bg-deep text-white`, `hero-grid` overlay, centered) — eyebrow,
     H2, blockquote kutipan + author, CTA ke `/about`, lalu 4 kartu `why.points`;
  3) **Clients** (`ClientsWall`, fallback `FALLBACK_CLIENTS`);
  4) **About teaser** (`bg-paper`);
  5) **CTA** card.
- `ChapterCard` (`src/components/sections/chapter-card.tsx`): `<Link>` utuh, top accent bar per
  brand (`ACCENT_STYLES`: brass/Professional, steel/Manpower, terracotta/Hospitality), radial
  blue wash, hover glow, watermark emblem `<Image>` di kanan atas (opacity 0.10 → 0.16 saat hover;
  dark 0.16 → 0.22), judul `chapter.name`, tagline, 3 highlights, `subdomainUrl`, CTA
  `{openLabel} {chapter.name}` → `/{locale}/{slug}`.
- Halaman publik lain: `/about`, `/blog` + `/blog/[slug]`, `/contact`, `/privacy-policy`,
  `/{locale}/[chapter]` (halaman brand — konten brand, jangan diubah), 404.
- Public site layout memakai `ThemeProvider` (next-themes, storage `sigma-theme`) —
  `useTheme().resolvedTheme` tersedia; 404/global 404 juga di dalam provider situs.
- Dictionary bilingual `src/i18n/dictionaries/{en,id}.json`; copy baru wajib EN+ID dan ditandai
  DRAFT untuk owner. Jangan mengubah copy CMS/`CHAPTER_FALLBACK`/`CHAPTER_SERVICES`.
- **Ruang lingkup yang dilarang disentuh**: admin `(admin)`, backend/CMS, route, `proxy.ts`,
  `/og`, sitemap, footer, halaman brand `/{locale}/[chapter]`, dan konten teks yang sudah ada.
- `--group-blue` (#002881 terang / #7A93F2 gelap) harus tetap terasa di kartu & link grup.

---

## 3. Arah visual & guardrail brand Sigma Talenta Group

Ikuti `references/brand-design-directions.md` (dialek **institutional holding & wayfinding**):

- **Palet terang**: pine `#12332C` / ink, emerald `#0F6B52` / brand-deep `#0A4D3B`,
  brand-light `#9FD8C0`, paper `#F7F5EF`, kartu putih, border `#E2DDD0`, group-blue `#002881`.
- **Palet gelap**: background `#0A1512`, foreground `#E8F1EC` / ink `#E9F2ED`, brand `#147A5C`,
  brand-deep `#93DDC0`, brand-light `#9FD8C0`, deep tetap `#12332C`, group-blue `#7A93F2`,
  border `#22382E`, paper `#0D1B16`.
- **Aksen brand anak** (Professional gold `#8F6410/#BF8A1E`, Manpower terracotta `#B8502C/#D97557`,
  Hospitality teal `#0B7A8C/#17A1B3`; gelap `#E3B45A/#F0C87E`, `#FF9A7C/#FFC0AB`,
  `#6BD6E8/#9FE7F1`) **hanya boleh muncul di dalam kartu/medan brand-nya sendiri** (seperti
  `ChapterCard` sekarang: bar, bullet, glow, Lottie motif kartu) — tidak bocor ke chrome/section
  grup lain.
- **Bentuk/motif**: kartu tenang `rounded-2xl`, garis emerald tipis, whitespace lega, emblem
  watermark; struktur/holding, jaringan 3 brand, bukan detail operasional penjualan.
- **Dilarang** (anti AI-slop): hero ramai/penuh animasi, menjual detail operasional brand anak,
  angka/fakta karangan, deretan nomor dekoratif baru (`01/02/03` — owner tidak menyukai), gradien
  ungu/neon, glassmorphism di mana-mana, emoji, teks di dalam kanvas Lottie (label tetap HTML),
  gerak cepat/berputar terus-menerus, Lottie di tiap section.
- Wajib: `prefers-reduced-motion` → frame statis tergambar penuh; `aria-hidden` untuk dekorasi;
  kontras AA; fokus keyboard terlihat; tanpa overflow 390–1440; `useTheme` fallback terang.

---

## 4. Batch kerja (berhenti untuk review tiap batch)

### Batch 0 — rencana & audit
Tulis `docs/lottie-enhancement-plan.md`: inventaris halaman/komponen publik, pilihan permukaan
Lottie (signature + kartu brand + 404; maksimal 3–4 total), sketsa tiap adegan (elemen, timing,
palet terang/gelap, ukuran kanvas), komponen bersama, file yang disentuh, rencana ukur/screenshot,
asumsi. Berhenti untuk review.

### Batch 1 — fondasi Lottie + 404 twin gelap
- Buat komponen bersama (mis. `src/components/lottie-figure.tsx`, client):
  - props: peta JSON terang+gelap untuk satu `scene` (atau `light`/`dark` + `scene`), `className`,
    opsional `playOn` (`visible` | `hover` | `manual`), `staticFrame`, `loop`;
  - **dynamic import** `lottie-web` di `useEffect` (guard `cancelled`, cleanup `destroy`,
    `container.innerHTML = ""`); pilih data dari `resolvedTheme` (fallback terang); recreate saat
    tema/scene berubah;
  - pause di luar viewport (`IntersectionObserver`); reduced motion via
    `useSyncExternalStore(matchMedia)` → `goToAndStop(staticFrame, true)` di frame yang sudah
    tergambar penuh; `aria-hidden`; wadah berasio tetap (tanpa layout shift).
- Refactor `not-found-view.tsx` memakai komponen bersama (perilaku copy/CTA/override judul/locale
  tetap). Buat **`public/lottie/lost-page-dark.json`** (geometri sama, palet terang-di-atas-gelap:
  emerald/mint `#93DDC0`/`#9FD8C0`, group-blue `#7A93F2`, aksen brand yang tetap terbaca di
  `#0A1512`/`#0D1B16`) dan pakai untuk tema gelap. Jangan hapus `lost-page.json`.
- Buat generator JSON mis. `scripts/generate-group-lottie.mjs` (Node ESM, tanpa deps) yang
  menghasilkan semua JSON terang/gelap dari satu definisi scene + palet (deterministik, ikut
  di-commit) + dokumentasi singkat di README (cara generate & menambah scene).
- Verifikasi 404 `/en/nope`, `/id/nope`, `/nope`, `/pages/missing`; tema terang/gelap; reduced
  motion; tsc/lint/build.

### Batch 2 — signature "One group, three specialist brands"
- Adegan Lottie utama (light+dark, mis. kanvas 600×300, loop tenang ~3–4 dtk): simpul grup di
  tengah (lingkaran/emblem geometris bersih — **jangan** mencoba menggambar ulang artwork logo
  secara rinci) dengan 3 simpul brand di sekelilingnya; garis konektor digambar halus satu per satu,
  ring/pulse emerald lembut, titik aksen brand hanya kecil di ujung cabang. Tanpa teks di dalam
  Lottie — nama brand tetap dari HTML.
- Penempatan default: section gelap **Why Sigma Talenta Group** di home (di atas eyebrow/H2 atau
  di antara H2 dan kutipan), ukuran sedang (`max-w-[420–560px]`, `mx-auto`, `aria-hidden`,
  `aspect` tetap), tidak menutupi teks dan tidak mendorong konten penting keluar fold. Boleh
  dipakai ulang di band gelap halaman About bila cocok (satu komponen).
- Hormati `prefers-reduced-motion` (frame statis penuh), pause di luar viewport, hindari loop yang
  mengganggu keterbacaan kutipan; jangan mengubah quote/poin/CTA.
- Verifikasi visual: screenshots 1440/390 terang/gelap, tidak ada layout shift, kontras teks di
  section gelap tetap AA.

### Batch 3 — kartu brand interaktif (micro-Lottie per brand)
- Tambahkan motif Lottie halus per brand di dalam `ChapterCard` (atau di komponen pembungkusnya),
  **di dalam wilayah kartu** dan tidak mengubah layout/tinggi kartu secara berarti:
  - **Professional** — motif ledger/statement + garis brass (gold) yang tergambar;
  - **Manpower** — node orang + alur proses (workforce → process), aksen terracotta;
  - **Hospitality** — arch/guest-journey/service gesture sederhana, aksen teal.
  Semua memakai kanvas & gaya garis konsisten dengan grup; opacity rendah seperti watermark emblem
  yang sekarang; 3 scene × 2 tema (`-dark`).
- Perilaku interaktif: bermain saat `hover` atau `focus-within` (keyboard) di desktop; di
  perangkat/sentuh tanpa hover, mainkan **sekali** saat kartu masuk viewport (IntersectionObserver)
  lalu berhenti di frame akhir; pause saat keluar viewport; reduced motion → frame statis.
  Kartu tetap `<Link>` ke halaman brand, copy/CTA/`subdomainUrl` tidak berubah, emblem watermark
  statis boleh dipertahankan di belakang atau diganti Lottie (pilih yang paling bersih; jangan
  dobel gambar & Lottie yang saling bertabrakan).
- Jangan menyentuh `DivisionMenu`/mobile sheet kecuali perlu — fokus batch ini kartu di home;
  jika ingin memakai ulang di menu, pastikan tidak menambah beban awal berlebihan (boleh
  direncanakan sebagai opsional setelah review).
- Verifikasi: ketiga kartu sama tinggi, tidak overflow, hover/focus memicu animasi (cek atribut SVG
  berubah), keyboard focus memicu juga, reduced motion statis, tidak ada aksesibilitas yang
  hilang (link tetap terbaca nama kartu), LCP hero tidak memburuk (dynamic import, hanya 1 Lottie
  aktif pada satu waktu atau pause yang tidak terlihat).

### Batch 4 — opsional (hanya jika disetujui di rencana)
Maksimal 1 penempatan tambahan yang beralasan, mis. aksen kecil di halaman About (story/value) atau
Lottie empty-state blog. Jangan menambah lebih dari batas 3–4 permukaan.

### Batch 5 — QA akhir & dokumentasi
Semua di §5; perbarui `docs/lottie-enhancement-plan.md` (status), README (bagian Lottie), dan bukti
di `docs/review/lottie/`.

---

## 5. Verifikasi & Definition of Done

### Prasyarat build/QA
- `.env.local`: `NEXT_PUBLIC_API_URL` (mis. `http://localhost:3000`) & `NEXT_PUBLIC_SITE_URL`.
  Home grup punya fallback `CHAPTER_FALLBACK`/`FALLBACK_CLIENTS`, tetapi build tetap memanggil API
  untuk chapter/clients; pastikan API hidup di port yang dirujuk (`curl -s -H 'X-Product: MAIN'
  http://localhost:3000/api/public/chapters?limit=1`).
- **Peringatan port**: 3001 dipakai bergantian oleh `sigma-talenta-web` dan `professional-web`;
  cek `ss -ltnp | grep ':3001 '` + `/proc/<pid>/cwd`, pakai port spare (mis. 3002) untuk preview.
  `NEXT_PUBLIC_*` di-inline saat build → rebuild setelah ubah env. Jangan pakai `next dev` di port
  milik owner.
- `npm run build` → cek `.next/BUILD_ID` & `.next/prerender-manifest.json` ada → `npx next start -p 3002`.
- QA browser: `Page.bringToFront()` + pastikan `document.visibilityState === "visible"` (tab
  tersembunyi menunda hidrasi & mem-pause rAF sehingga Lottie tampak beku).

### Yang harus dibuktikan
1. **Lottie hidup**: SVG di tiap panggung berubah antar sampel (~300ms); pada kartu brand, animasi
   mulai saat hover/focus (cek atribut `transform`/`opacity`/`d` berubah) dan tidak berjalan saat
   tidak aktif; saat keluar viewport berhenti.
2. **Tema**: toggle → `html.dark`; Lottie memuat JSON gelap (hash/warna fill SVG berbeda); 404
   memakai `lost-page-dark.json` di tema gelap; `localStorage.sigma-theme` persist setelah reload.
3. **Reduced motion** (`Emulation.setEmulatedMedia` `prefers-reduced-motion: reduce`): hash SVG
   identik setelah 1,2 dtk, frame statis menampilkan komposisi tergambar penuh (terutama 404, band
   Why, kartu brand); tidak ada auto-loop; hover/focus tidak memulai animasi.
4. **Interaksi kartu brand**: hover mouse & keyboard focus (Tab ke kartu) memicu motif; kartu tetap
   link ke `/{locale}/{slug}`; klik/Enter navigasi benar; tinggi ketiga kartu sama; copy, judul,
   highlights, `subdomainUrl`, dan CTA `Open Sigma …` tidak berubah; tidak ada elemen dekoratif
   yang menangkap pointer (`pointer-events-none`, `aria-hidden`).
5. **Layout & visual**: 1440/768/390 tanpa overflow (`scrollWidth <= clientWidth`); band gelap Why
   tetap centered, kutipan & poin tidak tertutup Lottie; kontras teks AA; screenshot terang+gelap
   untuk home (hero + Why + kartu), About (bila dipakai), 404 EN/ID.
6. **Performa**: `lottie-web` tidak di bundle/chunk awal halaman (dynamic import); JSON ringan
   (idealnya < 40KB/adegan); `PerformanceObserver` layout-shift ~0 saat mount; singular
   IntersectionObserver per instance; tidak ada hydration error di console.
7. **Regresi**: `/en`, `/id`, `/en/about`, `/id/about`, `/en/blog`, `/en/contact`, halaman brand
   `/{locale}/[chapter]` (tidak diubah), 404 EN/ID; header/nav/footer tidak berubah (task navbar
   terpisah); admin tidak tersentuh.
8. **Visual scene**: contact sheet beberapa frame tiap adegan light+dark dicek via vision — tidak
   ada bentuk terpotong, layer penting tidak tertutup (ingat: array `layers` Lottie indeks awal =
   paling atas), `trim` hanya untuk stroke, tidak ada teks di dalam JSON, gerak tidak lebih cepat
   dari ±3 dtk/loop.
9. `npx tsc --noEmit` OK; `npm run lint` 0 error (catat warning baseline bila ada); `npm run build`
   hijau.
10. Bukti: `docs/review/lottie/README.md` + screenshot 1440/390 terang/gelap (signature, kartu
    brand hover/focus, 404 terang/gelap, reduced-motion) + angka ukur. Update plan status.

Pitfall yang wajib diingat:
- Jangan memakai `lottie-react`; `lottie-web` imperatif + `destroy()` saat unmount/cleanup.
- JSON Lottie ditulis warna fill langsung ke SVG → twin gelap wajib file JSON terpisah; jangan
  CSS filter. JSON yang di-`import` ikut bundle; file di `public/lottie/` saja tidak dimuat
  komponen. Pilih pola konsisten (import JSON statis per scene + `import("lottie-web")` dinamis).
- 404 grup adalah client component yang juga dipakai global 404 — jaga agar tetap bekerja tanpa
  ThemeProvider/route params; locale tetap dari path.
- `ChapterCard` adalah Server Component yang di-render di home; komponen Lottie harus client dan
  hanya dibungkus di bagian visual kartu (jangan mengubah seluruh `ChapterCard` jadi client bila
  tidak perlu; bila perlu, pisahkan `BrandCardVisual` client).
- `NEXT_PUBLIC_*` di-inline saat build; build gagal bila API mati saat prerender (cek curl dulu).
- Hidden tab / headless: `Page.bringToFront()`, `visibilityState`, `Page.setEmulatedMedia` untuk
  reduced motion; bandingkan `scrollWidth` vs `clientWidth` (bukan `innerWidth`).
- Sticky header menutupi konten saat screenshot — offset ~90px; scroll instant.
- Jangan mencetak token/secret; jangan commit tanpa diminta; jangan menyentuh halaman brand
  `/{locale}/[chapter]` atau admin.

---

## 6. Definition of Done (ringkas)

- [ ] Komponen Lottie bersama (dynamic import, light/dark, reduced-motion static, pause offscreen,
      `aria-hidden`, tanpa layout shift) + 404 dimigrasi & punya twin gelap.
- [ ] Adegan signature "satu grup, tiga brand" terpasang tenang di section gelap Why (atau lokasi
      yang disetujui), dengan palet grup (pine/emerald/group-blue) light+dark.
- [ ] Kartu brand home interaktif: motif Lottie per brand (Professional/Manpower/Hospitality) main
      saat hover/focus (dan sekali di viewport untuk sentuh), kartu tetap link & layout/copy utuh.
- [ ] Embed 404 EN/ID, /en, /id, /en/about, /en/blog, /en/contact, halaman brand tidak berubah;
      header/nav/footer tidak tersentuh.
- [ ] Generator JSON + dokumentasi README; bukti screenshot & angka di `docs/review/lottie/`.
- [ ] `tsc` OK, `lint` 0 error, `build` hijau, tanpa overflow, kontras AA, reduced-motion lolos.
