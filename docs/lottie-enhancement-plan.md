# Rencana Enhancement Lottie — Sigma Talenta Group

Status: **Batch 0–5 selesai** (termasuk revisi owner: logo + motif kontinu di kartu, Lottie "Who we are" berwarna brand & "What we stand for" berikon nilai) — siap review final owner.
Repo: `/home/popdev/Documents/2026/dev/sigma/sigma-talenta-web` (branch `dev`).
Tanggal: 29 Desember 2026.

Batas permukaan: **3 permukaan Lottie** di situs publik (signature Why, kartu brand home,
404). Permukaan ke-4 (About) hanya opsional di Batch 4 dan butuh persetujuan owner.

## 1. Fakta repo terverifikasi (current state → implikasi)

| Fakta (file) | Implikasi desain |
|---|---|
| Next 16.3.4 App Router, Tailwind v4, React 19.2.8; `lottie-web@^5.13.0` sudah ada (`package.json:21`); `lottie-react` tidak ada | Pakai `lottie-web` imperatif + dynamic import; jangan tambah dependency. |
| Satu-satunya Lottie saat ini: `src/components/not-found-view.tsx` — import statis `lottie-web` + `public/lottie/lost-page.json`; `loadAnimation` di `useEffect`; tanpa pause `IntersectionObserver`, tanpa twin gelap, tanpa static frame selain `goToAndStop(0,true)` | Refactor ke komponen bersama; pindahkan `lottie-web` ke dynamic import; tambah twin gelap. |
| `public/lottie/lost-page.json`: 5.675 byte; `fr:60`, `ip:0`, `op:120` (loop 2 dtk), kanvas 360×240, 5 layer shape: `diamond-blue` #1e40af (112,108), `diamond-red` #b3261e (180,96), `diamond-aqua` #0d6f86 (248,108), `ring` ellipse 236×118 stroke #0f6b52 w2, `shadow` ellipse 132×16 fill #0f6b52 opacity 14 | Geometri twin gelap tinggal ganti warna; jangan hapus `lost-page.json`. Komposisi sudah tergambar penuh di frame 0 (cocok static frame). |
| 404 dipakai di `(site)/[locale]/not-found.tsx` dan `global-not-found.tsx`; global 404 membungkus `RootShell` + `ThemeProvider`; `NotFoundView` mengambil locale dari segmen pertama path dan override judul tab setelah 300ms | `useTheme()` tersedia di kedua jalur; tetap sediakan fallback terang bila provider tidak ada; copy/CTA/locale tidak diubah. |
| Build saat ini membundel `lottie-web` di chunk 404 (`.next/static/chunks/2yi5-5nbq-drb.js` mengandung `lottie`) | Dynamic import + `destroy()` wajib; verifikasi bundle halaman awal bebas `lottie-web`. |
| Home (`src/app/(site)/[locale]/page.tsx`, server component): Hero (`bg-paper`) → **Why** (`bg-deep text-white`, `hero-grid`) → Clients → About teaser (`bg-paper`) → CTA card. `loadChapters()`/`loadClients()` punya fallback statis | Satu-satunya band gelap home adalah Why — tempat natural signature scene; jangan menyentuh data fetch/copy. |
| `ChapterCard` (`src/components/sections/chapter-card.tsx`) server component; seluruh kartu `<Link>`; top accent bar per brand (brass/steel/terracotta → token `--ch-professional/-manpower/-hospitality`); radial blue wash; watermark `<Image>` emblem di kanan atas `h-36 sm:h-40` opacity `0.10→0.16` (gelap `0.16→0.22`); judul, tagline, 3 highlights, `subdomainUrl`, CTA; ukuran kartu 1440: 354.7×347.9 (ketiganya sama), 390: stacked 286.6/347.9/286.6 | Tambahkan motif lewat komponen client kecil yang hanya mengganti blok visual watermark; kartu tetap server component & link; tinggi kartu 1440 harus tetap sama. |
| `ThemeProvider` next-themes: `attribute="class"`, `storageKey="sigma-theme"`, default light, `enableSystem={false}`; `useTheme().resolvedTheme` tersedia di layout situs & global 404 | Pilih JSON dari `resolvedTheme` (fallback terang); recreate animasi saat tema berubah. |
| Token di `globals.css`: terang pine `#12332C`, emerald `#0F6B52`/`#0A4D3B`, brand-light `#9FD8C0`, paper `#F7F5EF`, border `#E2DDD0`, group-blue `#002881`; gelap bg `#0A1512`, foreground `#E8F1EC`, brand `#147A5C`, brand-deep `#93DDC0`, deep tetap `#12332C`, group-blue `#7A93F2`, card `#10201B`. Aksen brand terang: Professional `#8F6410/#BF8A1E`, Manpower `#B8502C/#D97557`, Hospitality `#0B7A8C/#17A1B3`; gelap `#E3B45A/#F0C87E`, `#FF9A7C/#FFC0AB`, `#6BD6E8/#9FE7F1` | Warna JSON ditulis inline ke SVG → twin gelap wajib file JSON terpisah (bukan CSS filter). Aksen anak hanya di dalam kartu/medan brand. |
| `scripts/generate-admin-guide-pdf.mjs` sudah memakai Node ESM tanpa dependency | Ikuti pola yang sama untuk generator Lottie deterministik. |
| Repo belum punya `README.md` (`git ls-files | grep -i readme` kosong) | Buat `README.md` root berisi bagian Lottie (cara generate & menambah scene). |
| Halaman publik lain: `/about`, `/blog` (+ empty/error state), `/blog/[slug]`, `/contact`, `/privacy-policy`, `/{locale}/[chapter]` (jangan diubah), 404 | Tidak ada permukaan Lottie baru di halaman-halaman ini kecuali opsional Batch 4. |

## 2. Permukaan Lottie yang dipilih

| ID | Permukaan | Scene | Ukuran | Kenapa di sini |
|---|---|---|---|---|
| S1 | Home → band gelap **Why Sigma Talenta Group** (di atas eyebrow, centered) | `group-network` + `-dark` | 600×300, `max-w-[460px]`, `aspect-[2/1]` | Satu-satunya band gelap home; memberi "hidup" institusional tanpa mengganggu hero/LCP dan tanpa menutupi kutipan/poin. |
| S2 | Home → 3 `ChapterCard` (`#brands`) | `brand-professional`, `brand-manpower`, `brand-hospitality` (+ `-dark`) | 360×240, watermark kanan bawah `h-36` + emblem logo tetap di kanan atas | Owner: logo emblem tetap ada **dan** motif Lottie juga ada di kartu, bergerak kontinu (bukan hanya saat hover); opacity 0.28 (gelap 0.30). |
| S3 | 404 lokal & global | `lost-page.json` (tetap) + **`lost-page-dark.json`** (baru) | 360×240, max 330px | Satu-satunya Lottie yang sudah ada; melengkapi twin gelap + fondasi komponen bersama. |
| S4 | `/about` → band gelap penutup CTA (di atas judul) | reuse `group-network` + `-dark` | 600×300, `max-w-[340px]` | Permintaan owner ("about us belum terganti"): band gelap yang sama dengan Why memakai signature scene yang sama tanpa scene baru. |
| S5 | `/about` → **Who we are** (story, di atas eyebrow) | `about-story` + `-dark` | 360×240, `max-w-[320px]` | Permintaan owner: 3 lingkaran beririsan (praktisi HR + operasi + akuntabilitas) dengan inti & pulse; loop kontinu. |
| S6 | `/about` → **What we stand for** (values, di atas eyebrow) | `about-values` + `-dark` | 360×240, `max-w-[320px]` | Permintaan owner: 4 node nilai (atas/kanan/bawah/kiri) terhubung ke ring pusat; loop kontinu. |

Total 6 penempatan (melewati batas awal 3–4 atas permintaan eksplisit owner untuk About).
Tidak ada Lottie di header/footer/admin/halaman brand.

## 3. Sketsa adegan

Semua scene baru: tanpa teks di kanvas, `aria-hidden`, loop tenang ≥ 3 dtk, layer
`array index 0 = paling atas`, `trim` hanya pada stroke, angka deterministik.

### 3.1 `group-network` / `group-network-dark` — 600×300, 60fps, 0–240 (4 dtk)

- **Elemen**: simpul grup di tengah (300,150): ring luar r36 stroke 2.5, ring dalam r18
  stroke 1.5, titik inti r6 fill; 3 konektor melengkung tipis ke simpul brand kiri-atas
  (150,100), kanan-atas (450,100), bawah-tengah (300,250); **simpul brand diperbesar
  (permintaan owner)**: ring r13 (26×26) stroke 2.5 + titik inti r4 (8×8) warna aksen brand,
  konektor berhenti di tepi ring; 1 ring pulse lembut di sekitar simpul grup. Tidak
  menggambar ulang artwork logo secara rinci.
- **Timing**: 0–24 simpul grup fade-in + scale 88→100; 24–150 tiga konektor digambar
  bergantian via trim 0→100 (mulai f24, f55, f85); 150–186 titik aksen brand muncul
  bergantian (scale 0→100); 150–230 ring pulse scale 100→140 opacity 45→0; 216–240 fade
  seluruh layer 100→0 agar loop tidak lompat (fade-in di awal 0–20).
- **Palet terang** (band Why selalu `#12332C`): stroke mint `#9FD8C0`, aksen simpul
  group-blue `#7A93F2`*, titik cabang partner terang Professional `#BF8A1E`, Manpower
  `#D97557`, Hospitality `#17A1B3`. **Gelap**: stroke mint `#93DDC0`/`#B6EAD6`, aksen
  `#7A93F2`, titik cabang `#F0C87E`, `#FFC0AB`, `#9FE7F1`.
- \* **Asumsi A5**: group-blue terang `#002881` terlalu gelap di atas `#12332C`, jadi twin
  terang memakai `#7A93F2` (group-blue gelap) agar garis biru tetap terbaca; bila owner
  ingin literal `#002881`, tinggal ganti palet di generator.
- **Static frame** (reduced motion): frame 200 (semua konektor & titik sudah tergambar).
- **Penempatan**: di atas eyebrow di dalam `Container` band Why, `mx-auto max-w-[460px]`
  (di 390 menyusut ke lebar kontainer), diikuti eyebrow/H2/kutipan/CTA/4 poin tanpa
  perubahan.

### 3.2 `brand-professional` / `-dark` — 360×240, 60fps, 0–216 (3.6 dtk)

- **Motif ledger/statement + seal**: 3 garis ledger horizontal (y 96/126/156, x 84→276,
  baris ketiga lebih pendek 84→196) stroke 2.5; 3 titik ledger kecil r2.5 di x 84; ring
  "seal" r24 di (286,62) stroke 2 dengan trim arc; titik inti r3.
- **Timing**: 3 garis trim 0→100 berurutan (f0–70, f24–94, f48–118); titik ledger pop
  f60–100; arc seal trim f90–170; titik inti f150–170; diam/opacity pulse halus f170–216.
  Static frame 170.
- **Palet**: terang `#8F6410` (garis) + `#BF8A1E` (aksen); gelap `#E3B45A` + `#F0C87E`.

### 3.3 `brand-manpower` / `-dark` — 360×240, 60fps, 0–204 (3.4 dtk)

- **Motif node orang + alur proses**: 3 node (ring r11 + kepala r4) di (90,150), (180,120),
  (270,90); 2 konektor melengkung antar node stroke 2; panah kecil di ujung kanan.
- **Timing**: node muncul berurutan f0–40, f40–80, f80–120 (scale 80→100 + fade); konektor
  trim 0→100 f30–100 dan f70–140; panah f140–160; tahan sampai 204. Static frame 150.
- **Palet**: terang `#B8502C` (garis) + `#D97557` (aksen); gelap `#FF9A7C` + `#FFC0AB`.

### 3.4 `brand-hospitality` / `-dark` — 360×240, 60fps, 0–228 (3.8 dtk)

- **Motif arch/guest journey**: path arch pintu (dari (120,170) naik ke puncak arch
  (180,70) turun ke (240,170)) stroke 2.5; garis counter horizontal (100,180)→(260,180)
  stroke 2; 2 titik tamu r4 yang bergerak lembut melewati arch.
- **Timing**: arch trim 0→100 f0–90; garis counter f40–110; 2 titik tamu masuk & bergerak
  pelan f110–200; tahan sampai 228. Static frame 200.
- **Palet**: terang `#0B7A8C` (garis) + `#17A1B3` (aksen); gelap `#6BD6E8` + `#9FE7F1`.

### 3.5 `lost-page-dark.json` — 360×240, 60fps, 0–120 (2 dtk, geometri identik)

- **Geometri**: byte-per-layer sama dengan `lost-page.json` (posisi, rotasi, keyframe,
  ellipse, ukuran).
- **Palet gelap**: `diamond-blue` #1e40af → `#7A93F2`; `diamond-red` #b3261e → `#FF9A7C`;
  `diamond-aqua` #0d6f86 → `#6BD6E8`; `ring` stroke & `shadow` fill #0f6b52 → `#93DDC0`
  (shadow tetap opacity 14).
- `lost-page.json` tidak dihapus/diubah; static frame = 0 (semua layer sudah tampil di
  frame 0).

### 3.6 `about-story` / `-dark` — 360×240, 60fps, 0–240 (4 dtk)

- 3 lingkaran beririsan r44 (pusat (180,100), (146,156), (214,156)) digambar via trim
  berurutan f0–60/45–105/90–150, masing-masing memakai warna brand: **Professional
  kuning/emas, Manpower merah-terracotta, Hospitality biru/teal**; titik inti r5 di
  (180,137) emerald (satu perusahaan) pop f150–170; pulse ring r12 group-blue f170–240.
  Static frame 190.
- Palet terang: Professional `#BF8A1E`, Manpower `#D97557`, Hospitality `#17A1B3`,
  core `#0F6B52`, pulse `#002881`; gelap `#F0C87E`, `#FF9A7C`, `#6BD6E8`, `#93DDC0`,
  `#7A93F2`.

### 3.7 `about-values` / `-dark` — 360×240, 60fps, 0–300 (5 dtk)

- Ring pusat r18 (trim f0–50) + 4 konektor trim f15–130 + 4 node bundar r20 dengan **ikon
  yang mewakili tiap poin**: atas "Deep HR expertise" = orang (kepala+bahu), kanan
  "A network that reaches" = globe (lingkaran + lintang + bujur), bawah "Trained,
  supervised staff" = dua staf, kiri "Compliance as a habit" = perisai + centang. Node pop
  f110–175 bergantian (emerald/blue), lalu tiap node pulse scale 100→112→100 berurutan
  f195–275; titik inti f170–185; pulse ring f185–300. Static frame 200.
- Palet terang: `#0F6B52` + `#002881`; gelap `#93DDC0` + `#7A93F2`.

## 4. Komponen bersama & generator

### 4.1 `src/components/lottie-figure.tsx` (client, baru)

```ts
type LottieFigureProps = {
  light: object;              // animationData JSON terang (import statis di wrapper)
  dark: object;               // animationData JSON gelap
  className?: string;         // wadah berasio tetap, mis. "aspect-[2/1] w-full max-w-[460px]"
  playOn?: "visible" | "hover" | "once"; // default "visible"
  loop?: boolean;             // default true
  staticFrame?: number;       // frame komposisi penuh untuk reduced-motion
  testId?: string;
};
```

Perilaku:

- `"use client"`; wrapper `<div aria-hidden className="pointer-events-none select-none …">`
  dengan rasio tetap dari `className` (tanpa layout shift; SSR merender wadah kosong).
- Dynamic import: `import("lottie-web")` di dalam `useEffect` (guard `cancelled`,
  `container.innerHTML = ""`, cleanup `animation.destroy()`); tidak ada import statis
  `lottie-web` di file lain.
- Tema: `useTheme().resolvedTheme` (fallback `"light"` bila undefined); pilih `light`/`dark`
  dan recreate animasi saat tema berubah (deps effect).
- Reduced motion: `useSyncExternalStore(matchMedia("(prefers-reduced-motion: reduce)"))` →
  `goToAndStop(staticFrame, true)`, tanpa autoplay/loop/hover.
- `playOn="visible"` (Why, 404): `IntersectionObserver` per instance (threshold ~0.15,
  rootMargin `80px`) → `play()` saat masuk viewport, `pause()` saat keluar; tidak render
  animasi sebelum terlihat.
- `playOn="hover"` (kartu brand): pasang `pointerenter`/`pointerleave` +
  `focusin`/`focusout` pada `container.closest("a")` (kartu) dengan fallback container →
  main loop saat hover/focus-within, pause saat keluar. Deteksi perangkat sentuh
  (`matchMedia("(hover: none)")`): mainkan **sekali** saat kartu masuk viewport
  (`IntersectionObserver`), berhenti di frame akhir; pause saat keluar viewport.
- `aria-hidden`, `pointer-events-none`; satu observer per instance; `destroy()` saat
  unmount.

### 4.2 Wrapper client per scene (import JSON statis)

- `src/components/lottie/group-network.tsx` — import `group-network.json` +
  `group-network-dark.json`; render `<LottieFigure playOn="visible" staticFrame={200}
  className="mx-auto aspect-[2/1] w-full max-w-[460px]" />`.
- `src/components/lottie/brand-motif.tsx` — prop `slug: ChapterSlug`; import 6 JSON brand;
  render `<LottieFigure playOn="hover" loop staticFrame={150|170|200} className="h-full w-full" />`.
- `src/components/not-found-view.tsx` — import `lost-page.json` + `lost-page-dark.json`;
  ganti blok `lottie.loadAnimation` dengan `<LottieFigure light={…} dark={…}
  playOn="visible" staticFrame={0} testId="not-found-lottie" className="aspect-[3/2]
  w-full max-w-[330px]" />`. Copy, tombol, override judul, locale dari path tetap.

Pola konsisten: **JSON di-import statis di wrapper client yang memakainya; `lottie-web`
hanya dynamic import di `LottieFigure`.** JSON di `public/lottie/` tetap di-commit sebagai
aset sumber + keluaran generator, tetapi komponen memuat lewat import statis (bukan fetch).

### 4.3 Integrasi `ChapterCard` & home

- `ChapterCard` tetap server component. Blok watermark `<Image>` emblem di kanan atas
  **diganti** `<BrandMotif slug={chapter.slug} />` di dalam span pembungkus yang sama
  (posisi `-right-6 -top-6 h-36 sm:h-40`, opacity 0.10→0.16 hover; gelap 0.16→0.22).
  Tidak ada gambar + Lottie dobel di kartu (keputusan L2; emblem watermark tetap dipakai
  di `DivisionMenu` & mobile sheet yang tidak disentuh).
- Home (`page.tsx`) menyisipkan `<GroupNetwork />` di band Why sebelum eyebrow; tidak ada
  perubahan pada kutipan, poin, CTA, data fetch.

### 4.4 `scripts/generate-group-lottie.mjs` (Node ESM, tanpa dependency)

- Sumber tunggal definisi scene + tabel palet terang/gelap; helper bentuk (rect/ellipse/
  path/trim/transform/keyframe) + pembulatan angka deterministik (tanpa timestamp/acak).
- Output (ditulis ke `public/lottie/`):
  `lost-page-dark.json`, `group-network.json`, `group-network-dark.json`,
  `brand-professional.json`, `brand-professional-dark.json`, `brand-manpower.json`,
  `brand-manpower-dark.json`, `brand-hospitality.json`, `brand-hospitality-dark.json`.
  `lost-page.json` dipertahankan; generator memverifikasi geometri twin gelap mengikuti
  file itu (lihat §3.5).
- `--check` opsional: generate ulang ke memori dan bandingkan dengan file di disk (deteksi
  drift).
- Dokumentasi: `README.md` root (baru) — bagian Lottie: perintah generate, daftar scene,
  cara menambah scene (definisi palet → builder → file output → import JSON statis di
  wrapper → props `LottieFigure`), pitfall (layer order, twin warna, static frame, tanpa
  teks, tanpa `lottie-react`).

## 5. File yang akan disentuh

| File | Batch | Perubahan |
|---|---|---|
| `src/components/lottie-figure.tsx` | 1 | Baru — komponen bersama |
| `src/components/not-found-view.tsx` | 1 | Refactor ke `LottieFigure` + twin gelap |
| `public/lottie/lost-page-dark.json` | 1 | Baru — twin gelap |
| `scripts/generate-group-lottie.mjs` | 1 | Baru — generator semua JSON |
| `README.md` | 1 | Baru (repo belum punya) — bagian Lottie |
| `public/lottie/group-network*.json` | 2 | Baru — signature scene terang/gelap |
| `src/components/lottie/group-network.tsx` | 2 | Baru — wrapper client |
| `src/app/(site)/[locale]/page.tsx` | 2 | Sisipkan `<GroupNetwork />` di band Why |
| `public/lottie/brand-*.json` (6 file) | 3 | Baru — motif 3 brand × 2 tema |
| `src/components/lottie/brand-motif.tsx` | 3 | Baru — wrapper client |
| `src/components/sections/chapter-card.tsx` | 3 | Ganti blok watermark `Image` → `BrandMotif` (layout/copy tetap) |
| `docs/lottie-enhancement-plan.md` | 0–5 | Status tiap batch |
| `docs/review/lottie/README.md` + screenshot | 1/2/3/5 | Bukti angka + gambar |

Tidak menyentuh: admin `(admin)`, backend/CMS, route, `proxy.ts`, `/og`, sitemap, footer,
halaman brand `/{locale}/[chapter]`, dictionary/copy, `globals.css` (kecuali ternyata
dibutuhkan untuk fallback — rencananya tidak).

## 6. Rencana verifikasi & pengukuran

Prasyarat: API hidup di `.env.local` (`http://localhost:3000`,
`/api/public/chapters?limit=1` dengan `X-Product: MAIN`), `npm run build`, cek port
(`:3001` milik `manpower-web`), preview `npx next start -p 3002`.

1. **Lottie hidup**: SVG berubah antar sampel ~300ms di signature, kartu (hover/focus),
   404. Hover mouse & focus keyboard memicu perubahan atribut SVG; saat tidak aktif
   animasi berhenti. Scroll keluar viewport → SVG stabil (pause); kembali → berjalan lagi.
2. **Tema**: toggle → `html.dark`; fill SVG berbeda vs terang; 404 memakai palet gelap
   (`#7A93F2`, `#FF9A7C`, `#6BD6E8`, `#93DDC0`); `localStorage.sigma-theme` persist
   setelah reload.
3. **Reduced motion** (`Emulation.setEmulatedMedia` `prefers-reduced-motion: reduce`):
   hash SVG identik setelah 1,2 dtk di 404, Why, kartu brand; frame statis menampilkan
   komposisi penuh (kontak sheet + vision); hover/focus tidak memulai animasi.
4. **Kartu brand**: hover & Tab focus memicu motif; kartu tetap link `/{locale}/{slug}`;
   klik/Enter navigasi benar; tinggi ketiga kartu 1440 tetap sama (baseline 347.9px semua);
   copy/judul/highlights/`subdomainUrl`/CTA tidak berubah; tidak ada elemen dekoratif
   menangkap pointer (`pointer-events-none`, `aria-hidden`).
5. **Layout & visual**: 1440/768/390 `scrollWidth <= clientWidth`; band Why tetap
   centered, kutipan & poin tidak tertutup; kontras AA; screenshot terang+gelap (home hero
   + Why + kartu), 404 EN/ID.
6. **Performa**: `lottie-web` tidak di chunk awal halaman (cek manifest/chunk yang dimuat
   home; dynamic import); tiap JSON < 40KB; `PerformanceObserver` layout-shift ~0 saat
   mount; 1 IntersectionObserver per instance; tidak ada error hidrasi di console.
7. **Regresi**: `/en`, `/id`, `/en/about`, `/id/about`, `/en/blog`, `/en/contact`, halaman
   brand `/{locale}/[chapter]` (tidak diubah), 404 `/en/nope`, `/id/nope`, `/nope`,
   `/pages/missing`; header/nav/footer tidak berubah (task navbar terpisah); admin tidak
   tersentuh.
8. **Scene**: contact sheet beberapa frame (0/25/50/75/100%) tiap adegan terang+gelap
   dicek via vision — tidak ada bentuk terpotong, layer penting tidak tertutup, trim hanya
   stroke, tidak ada teks di JSON, loop scene baru ≥ 3 dtk.
9. **Kode**: `npx tsc --noEmit`, `npm run lint` (0 error, catat warning baseline),
   `npm run build` hijau; `.next/BUILD_ID` & `.next/prerender-manifest.json` ada.
10. **Bukti**: `docs/review/lottie/README.md` + screenshot 1440/390 terang/gelap
    (signature, kartu brand hover/focus, 404 terang/gelap, reduced-motion) + angka ukur.

Baseline terukur untuk pembanding: kartu brand 1440 = 354.7×347.9px (3 kartu sama);
`lost-page.json` = 5.675 byte, 360×240, 120 frame; 404 saat ini hanya memuat fill terang
(`rgb(30,64,174)`, `rgb(179,37,30)`, `rgb(13,110,133)`, `rgb(15,107,82)`); chunk 404 saat
ini mengandung `lottie-web`.

## 7. Batch kerja & status pelaksanaan

| Batch | Isi | Status | Bukti |
|---|---|---|---|
| 0 | Audit & rencana (dokumen ini) | **selesai** | Fakta §1, sketsa §3, baseline §6 |
| 1 | Fondasi `LottieFigure` + twin gelap 404 + generator + README | **selesai (review owner)** | `docs/review/lottie/README.md`: 404 EN/ID/global, tema terang/gelap, reduced-motion statis, pause offscreen, `lottie-web` hanya chunk dinamis, generator `--check` ok, tsc/lint/build hijau |
| 2 | Signature `group-network` di band Why | **selesai (review owner)** | `docs/review/lottie/README.md`: scene 600×300/240f, 8.3KB×2; animasi & trim hidup; pause offscreen; tema terang/gelap beda fill; reduced-motion statis komposisi penuh; tanpa overlap/overflow; screenshot 1440/390 terang+gelap; **enhanced**: simpul brand ring 26px + core 8px (9.4KB×2) |
| 3 | Motif Lottie kartu brand (hover/focus/touch) | **revisi selesai (owner)** | Kartu kini menampilkan **logo emblem di kanan atas + motif Lottie kontinu di kanan bawah** (216×144, opacity 0.28/0.30); loop 4 dtk/3,8 dtk dengan hold panjang; animasi jalan tanpa hover; pause offscreen; reduced-motion statis; tinggi kartu tetap 347.9px |
| 4 | About reuse `group-network` (permintaan owner) | **selesai (review owner)** | Band gelap penutup `/about` memakai `GroupNetwork` `max-w-[340px]` (340×170); gap 24px ke judul; animasi/pause/tema/reduced-motion sama; overflow 1425/1425 & 390/390; screenshot 1440/390 |
| 4b | About **Who we are** & **What we stand for** (permintaan owner) | **selesai (review owner)** | `about-story` (3 lingkaran beririsan warna brand) & `about-values` (4 node berikon nilai) 360×240 di atas eyebrow, gap 12px; animasi kontinu, pause offscreen, twin gelap, reduced-motion statis; screenshot 1440/390 |
| 5 | QA akhir, screenshot, update README/bukti | **selesai** | Matriks 1440/390 EN+ID light/dark: semua Lottie hidup, pause offscreen, twin gelap, reduced-motion statis, 404 lokal/global, regresi halaman 200, contact sheet 7 scene dicek vision, `tsc`/`lint`/`build` hijau, bukti di `docs/review/lottie/` |

### Batch 2 hasil (terukur)

- Scene `group-network` / `group-network-dark`: 600×300, 60fps, 0–240 (4 dtk), 8 layer
  (`endpoint-professional/manpower/hospitality`, `group-node`, 3 `connector-*`,
  `pulse-ring`), 8.331 / 8.333 byte; `staticFrame = 200`.
- Terpasang di `src/app/(site)/[locale]/page.tsx` sebelum eyebrow band Why
  (`<GroupNetwork />` = `LottieFigure` `playOn="visible"`, `max-w-[460px]`, `aspect-[2/1]`,
  `mb-3`), wrapper 460×230 (1440/768) / 358×179 (390).
- Animasi hidup (hash berubah saat terlihat), trim konektor tergambar bertahap
  (`d` length berubah), pause saat di luar viewport (hash diam), lanjut lagi saat kembali.
- Tanpa overlap teks (Lottie bottom 1516.2 vs eyebrow top 1528.2), layout shift ~0.0006,
  tanpa console error; `scrollWidth = clientWidth` di 1440/768/390; chunk awal home tanpa
  `lottie-web` (`bodymovin`), JSON ikut chunk halaman 8KB×2.
- Reduced motion: 10 path tetap tergambar penuh (static frame 200), hash identik setelah
  1,2 dtk.
- Bukti lengkap + screenshot: `docs/review/lottie/README.md`.

### Batch 3 + 4 hasil (terukur)

- Generator: 6 JSON brand (`brand-professional` 7.993/7.995B, `brand-manpower` 6.858/6.827B,
  `brand-hospitality` 4.062/4.068B; 360×240; op 216/204/228; staticFrame 170/150/200) +
  `group-network` diperbesar simpul cabangnya (9.439/9.438B, tetap 600×300/240f).
- `BrandMotif` (client) menggantikan `<Image>` emblem watermark di `ChapterCard`; kartu tetap
  server component + `<Link>`; wrapper `h-36 sm:h-40 aspect-[3/2]` (240×160 di 1440, 216×144
  di 390); opacity 0.10→0.16 (gelap 0.16→0.22); `pointer-events-none`, `aria-hidden`.
- Kartu 1440: 3 kartu 354.7×347.9px (tetap sama); copy/CTA/href utuh; klik kartu Hospitality
  → `/en/hospitality`; target `elementFromPoint` di tengah kartu tetap di dalam `<a>`.
- Perilaku: headless default `hover:false` (touch path) → animasi main sekali saat masuk
  viewport lalu berhenti di frame akhir (hash stabil); dengan media `hover:hover`
  distub untuk QA desktop: idle diam, hover main (hash berubah tiap sampel), leave pause,
  focus (keyboard) main, blur pause; scroll ke Why → kartu offscreen berhenti.
- Tema gelap: stroke/fill tiap motif berubah ke palet gelap (mis. Professional
  `rgb(226,180,90)`/`rgb(239,199,125)`); Why dark twin `rgb(146,221,192)`/`rgb(182,234,213)`.
- Reduced motion: ketiga motif diam (hash identik 0.6 dtk ×2) dengan komposisi penuh
  (professional 8 path, manpower 9 path, hospitality 4 path); screenshot static 1440
  menunjukkan ledger+seal, node+alur, arch+counter.
- About (S4): `GroupNetwork className="max-w-[340px]"` di band gelap penutup, 340×170, gap
  24px ke judul CTA; overflow 1425/1425 (1440) & 390/390 (390); animasi/pause/tema/reduced
  motion sama; screenshot 1440 & 390.
- Home QA: `errors: []`, `shifts: 0.0012` (1440) dan `0` (390); overflow 1425/1425 & 390/390.
- Kode: `tsc` OK, `lint` 0 error, `build` hijau, generator `--check` ok; chunk awal home
  tetap tanpa `lottie-web` (`bodymovin`).

### Revisi pasca-review owner (29 Des 2026)

- **Kartu brand**: emblem watermark `<Image>` dikembalikan di kanan atas; `BrandMotif`
  dipindah ke kotak `h-36 aspect-[3/2]` (216×144) di kanan bawah, `playOn="visible"` (loop
  kontinu, bukan hover), opacity 0.28 (hover 0.34; gelap 0.30/0.36). Loop brand diperpanjang
  (professional 240f, manpower 228f, hospitality 240f) dengan hold panjang + fade singkat;
  staticFrame tetap 170/150/200. Terukur: 3 kartu tetap 354.7×347.9px, masing-masing punya
  2 `<img>` emblem + SVG Lottie; hash SVG berubah tanpa hover (5 sampel), pause saat offscreen
  dan lanjut saat kembali; `errors: []`, `shifts: 0`, overflow 1425/1425.
- **About Who we are**: `about-story.json` 5.444B / `-dark` 5.460B (3 lingkaran beririsan +
  inti + pulse, 4 dtk), wrapper `AboutStory` 320×213.3, gap 12px ke eyebrow; animasi kontinu
  & pause offscreen; reduced-motion statis (5 path lengkap, hash stabil). Screenshot
  `about-story-light-1440.png`, `about-story-light-390.png`, `about-story-reduced-motion-1440.png`.
- **About What we stand for**: `about-values.json` 12.353B / `-dark` 12.388B (4 node nilai +
  ring pusat + konektor, 4,3 dtk), wrapper `AboutValues` 320×213.3, gap 12px; animasi
  kontinu & pause offscreen; tema gelap memuat fill/stroke gelap; reduced-motion statis
  (15 path lengkap). Screenshot `about-values-light-1440.png`, `about-values-light-390.png`,
  `about-values-dark-1440.png`, `about-values-reduced-motion-1440.png`.
- Overflow About 1440/390: 1425/1425 & 390/390; `errors: []`, `shifts: 0`.
- `tsc` OK, `lint` 0 error, `build` hijau, generator `--check` ok (14 file JSON).

### Revisi tahap 2 (permintaan owner, 29 Des 2026)

- **Who we are**: 3 lingkaran kini memakai warna brand — Professional `#BF8A1E` (kuning/emas),
  Manpower `#D97557` (merah), Hospitality `#17A1B3` (biru/teal) — dengan inti perusahaan
  emerald `#0F6B52` dan pulse group-blue `#002881`; dark twin `#F0C87E`/`#FF9A7C`/`#6BD6E8`
  + `#93DDC0`/`#7A93F2`. JSON 5.488/5.493B; wrapper max-w-[360px] (360×240); static frame
  190. Terukur: stroke SVG berisi `rgb(190,137,30)`, `rgb(217,117,86)`, `rgb(22,160,179)`,
  `rgb(0,40,129)`; reduced-motion statis; overflow 1425/1425 & 390/390.
- **What we stand for**: 4 node r20 dengan ikon per poin (orang/HR, globe/jaringan, dua
  staf, perisai+centang); 22 path saat reduced motion; op 300f (5 dtk), static frame 200;
  pulse bergantian tiap node; JSON 16.920/16.971B; wrapper max-w-[360px] (360×240). Dark
  twin `rgb(146,221,192)`/`rgb(122,147,242)`; animasi kontinu & pause offscreen; overflow
  1425/1425 & 390/390. Screenshot: `about-story-reduced-motion-1440.png`,
  `about-values-reduced-motion-1440.png`, `about-story-light-1440.png`,
  `about-values-light-1440.png`, `about-values-dark-1440.png`, `about-story-light-390.png`,
  `about-values-light-390.png`.

### Batch 5 — QA akhir (29 Des 2026)

- **Rute**: `/en`, `/id`, `/en/about`, `/id/about`, `/en/blog`, `/id/blog`, `/en/contact`,
  `/id/contact`, `/en/privacy-policy`, `/en/professional`, `/id/manpower`, `/en/hospitality`
  → 200; `/en/nope` & `/id/nope` → 404 (heading EN "This page has moved on." / ID "Halaman
  ini tidak ada di sini.", title lokal); `/nope` & `/pages/missing` redirect 307 → 404.
- **Liveness**: home 4 permukaan (`group-network`, 3 brand motif) + About 3 (`about-story`,
  `about-values`, `group-network` CTA) + 404 semuanya ber-SVG dan hash berubah antar sampel;
  kartu/About pause saat offscreen dan lanjut saat kembali.
- **Tema**: toggle → `html.dark`; `localStorage.sigma-theme="dark"` persist setelah reload;
  stroke dark terverifikasi (`rgb(239,199,125)`, `rgb(255,154,123)`, `rgb(107,213,232)`,
  `rgb(121,146,241)` untuk Who we are; brand motif `rgb(226,180,90)`/`rgb(239,199,125)`;
  values `rgb(146,221,192)`; 404 dark twin).
- **Reduced motion**: hash statis identik setelah 0,7 dtk untuk `about-story` & `about-values`;
  kartu brand statis menampilkan logo emblem + motif frame penuh; 404 reduced-motion tetap
  statis; screenshot `batch3-cards-static-1440.png`, `about-story-reduced-motion-1440.png`,
  `about-values-reduced-motion-1440.png`, `batch1-404-reduced-motion-1440.png`,
  `batch2-why-reduced-motion-1440.png`, `batch4-about-cta-reduced-motion-1440.png`.
- **Layout**: overflow 1425/1425 (1440) & 390/390 (390) di home/About/404; tinggi kartu
  347.9px; logo 2 `<img>` + motif 216×144 per kartu; `errors: []`, CLS 0 (home) / 0,0006
  (About 1440) / 0,0013 (390).
- **Performa**: 14 JSON total 111.853 B (terbesar `about-values-dark.json` 16.971 B, jauh di
  bawah batas 40 KB); chunk `lottie-web` (`3c88b_dfz1e-1.js`) tidak ada di 13 script awal
  `/en` (`initial_lottie_hit=0`) — hanya dynamic import.
- **Contact sheet** (`docs/review/lottie/contact-*.png`, 7 scene × light/dark × 4 frame)
  dicek vision: `group-network`, `about-story`, `about-values`, `brand-professional`,
  `brand-manpower`, `brand-hospitality` (dan `lost-page`) — tidak ada bentuk terpotong,
  layer urut, frame akhir lengkap.
- **Kode**: generator `--check` ok (14 file); `npx tsc --noEmit` OK; `npm run lint` 0 error;
  `npm run build` hijau; `.next/BUILD_ID` & `.next/prerender-manifest.json` ada. Regresi:
  header/nav/footer utuh, halaman brand tidak berubah, admin tidak disentuh.
- **Bukti akhir** di `docs/review/lottie/`: `qa-final` tercatat di README review; screenshot
  1440/390 terang+gelap untuk home (Why + kartu), About (story/values/CTA), 404 EN/ID,
  reduced-motion, dan contact sheet.

## 8. Asumsi & keputusan yang perlu dikonfirmasi

Keputusan owner 29 Des 2026: **A1, A2, A3 dikonfirmasi "ya"** (signature di atas eyebrow
`max-w-[460px]`; Lottie menggantikan watermark emblem statis di kartu home; tidak ada
permukaan ke-4 di About). A4–A7 tetap seperti tertulis.

- **A1**: Signature `group-network` ditempatkan di atas eyebrow band Why, `max-w-[460px]`,
  centered. *(Disetujui owner.)*
- **A2**: Di kartu brand home, **logo emblem watermark tetap ada** di kanan atas dan motif
  Lottie juga tampil di kanan bawah (bergerak kontinu, bukan hanya saat hover). *(Revisi
  owner 29 Des 2026: sebelumnya Lottie menggantikan emblem.)*
- **A3**: Tidak ada permukaan Lottie ke-4 di Batch 4 kecuali owner meminta. *(Owner meminta
  About pada 29 Des 2026 → total 6 penempatan: Why, 3 kartu brand, 404, About CTA,
  Who we are, What we stand for.)*
- **A4**: `README.md` root dibuat baru (repo belum punya README) dan memuat bagian Lottie.
- **A5**: Karena band Why selalu `bg-deep #12332C` di kedua tema, twin "terang" signature
  memakai palet on-dark (mint `#9FD8C0`, group-blue `#7A93F2`, aksen partner terang) dan
  twin gelap memakai mint/aksen gelap; bukan `#002881` literal di band gelap.
- **A6**: Pola import: JSON statis di wrapper client per scene; `lottie-web` dynamic import
  hanya di `LottieFigure`.
- **A7**: `lost-page.json` dipertahankan apa adanya (loop 2 dtk); retiming ke ≥3 dtk tidak
  dilakukan kecuali owner meminta terpisah.

## 9. Risiko & mitigasi

| Risiko | Mitigasi |
|---|---|
| JSON gelap/warna tidak terbaca di latar | Twin file per scene; cek kontras + contact sheet via vision di kedua tema. |
| Layout shift / LCP memburuk | Wadah berasio tetap; JSON kecil; `lottie-web` dynamic import; ukur CLS & chunk home. |
| Kartu brand jadi ramai/dobel gambar | Ganti watermark emblem dengan satu motif Lottie; opacity rendah (0.10–0.16); verifikasi screenshot. |
| Animasi mengganggu keterbacaan kutipan Why | Penempatan di atas eyebrow, ukuran sedang, loop pelan 4 dtk, tanpa teks; pause di luar viewport. |
| Reduced-motion tetap beranimasi | `goToAndStop(staticFrame, true)` + uji hash SVG 1,2 dtk + uji hover/focus tidak memulai. |
| Tab tersembunyi / headless membuat Lottie tampak beku | `Page.bringToFront()` + `visibilityState === "visible"` sebelum sampling. |
| Build gagal bila API mati | Cek `curl` API `:3000` sebelum build; fallback konten statis tetap ada. |
