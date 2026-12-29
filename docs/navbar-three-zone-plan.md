# Rencana Navbar 3-Zona — Sigma Talenta Group

Status: **Batch 0–2 selesai** (Batch 1 perbaikan + penyesuaian label CTA; Batch 2 QA akhir & bukti final) — siap review owner.
Repo: `/home/popdev/Documents/2026/dev/sigma/sigma-talenta-web` (branch `dev`).
Audit: 29 Desember 2026.

Lingkungan ukur (bukan dari kode saja):

- API lokal `sigma-talenta-api` di `:3000` (`X-Product: MAIN`, `/api/public/chapters` 200).
- `npm run build` hijau → `npx next start -p 3002` (`.next/BUILD_ID` dan
  `.next/prerender-manifest.json` ada).
- **Catatan port**: `:3001` sedang dipegang `manpower-web` (PID 40891, cwd
  `.../manpower-web`), jadi preview memakai `:3002`. `:3000` dipakai API.
- Pengukuran diambil dengan browser (CDP `Emulation.setDeviceMetricsOverride`),
  `document.visibilityState === "visible"`, `window.scrollTo({ behavior: "instant" })`.
  Pitfall: listener `scrolled` baru aktif setelah hidrasi — tunggu ±1,5–2 dtk setelah
  navigasi sebelum mengukur state scrolled.

## 1. Keputusan yang dikunci (dari prompt)

| # | Keputusan |
|---|---|
| G1 | Pertahankan grid 3 zona `lg:grid-cols-[1fr_auto_1fr]` (mobile `grid-cols-[1fr_auto]`): logo kiri, nav tengah, kontrol kanan. Tidak kembali ke `justify-between`. |
| G2 | Nav benar-benar center di 1440, 1280, **dan 1024** (top & scrolled): `|navCenterX − rowCenterX| ≤ 1px`; logo menempel tepi kiri konten; klaster kanan menempel tepi kanan konten. |
| G3 | Item tengah tidak berubah: Home, Explore (`DivisionMenu`), About, Articles, Contact — urutan/label/aria-current tetap. Tidak ada FAQ/menu baru. |
| G4 | Urutan kanan tidak berubah: language → theme → CTA (`dict.nav.contactCta` → `/contact`). Tidak ada perubahan copy. |
| G5 | Perbaiki hanya masalah nyata; bila 1024 tidak muat boleh mengetatkan padding/gap nav atau menaikkan breakpoint nav/CTA ke `xl` dengan catatan keputusan, asal 1280/1440 tetap 3 zona dan 1024 tidak overlap/overflow. |
| G6 | Dialek visual tidak berubah (palet, font, radius pill, tinggi 72→64 scrolled, Wordmark, glass panel Explore, kartu brand, animasi transisi). |
| G7 | Mobile < `lg` tetap seperti sekarang; mobile sheet lengkap, Escape/outside/route-close, fokus kembali ke trigger, LanguageSwitcher tidak `flex-1`. |
| G8 | Aksesibilitas: `aria-label`, `aria-expanded`/`aria-controls`, fokus keyboard terlihat, target sentuh ≥ 40px, tidak ada jebakan fokus. |
| G9 | Tidak ada perubahan copy/dictionary; `rememberLocale`, `switchLocalePath`, logika `scrolled` tidak diubah. |

## 2. Hasil audit (angka terukur)

### 2.1 Desktop 1440 & 1280 (EN, juga dicek ID)

| Viewport | State | Tinggi row | `navCenterΔ` | `logoΔ` | `actionsΔ` | Overlap | Overflow (`scrollW/clientW`) |
|---|---|---|---|---|---|---|---|
| 1440 | top | 72px | 0.00px | 0px | 0px | tidak | 1425/1425 |
| 1440 | scrolled | 64px | 0.00px | 0px* | 0px* | tidak | 1425/1425 |
| 1280 | top | 72px | 0.00px | 0px | 0px | tidak | 1265/1265 |
| 1280 | scrolled | 64px | 0.00px | 0px* | 0px* | tidak | 1265/1265 |

- \* Diukur terhadap tepi konten termasuk border 1px pill scrolled; bila padding saja
  dihitung, terbaca +1/−1px — itu border, bukan cacat.
- Nav 1 baris; 5 item (Home, Explore, About, Articles, Contact); lebar nav EN 456.53px /
  ID 472.75px; klaster kanan EN 294.25px / ID 298.39px.
- Scrolled: logo `h-10` (40px) di row 64px, tidak melorot keluar pill.
- Panel Explore (1440, top & scrolled): 768×169.3px, 3 kartu 240.7×111.3px, posisi di
  bawah trigger, tidak ada ancestor `overflow` yang memotong, `aria-expanded="true"`,
  `inert=false`; `navCenterΔ` tetap 0.00px pada 5 sampel selama label trigger berganti
  (Professional → Manpower → Hospitality). Escape menutup dan fokus kembali ke trigger.
- Keyboard nyata: Tab ke trigger → Enter membuka panel → Tab masuk ke kartu
  (`Sigma Professional`) → Escape menutup & fokus kembali ke trigger.
- Urutan Tab: skip-link → logo → Home → Explore → About → Articles → Contact → EN → ID →
  theme → CTA → konten. Semua fokus terlihat (outline/ring).

### 2.2 1024 — **GAGAL G2 (temuan utama)**

| Locale | State | `navCenterΔ` | Kolom grid terhitung | Overlap | Overflow |
|---|---|---|---|---|---|
| en | top | **−54.02px** | 186.22 / 456.53 / 294.25 | tidak | 1009/1009 |
| en | scrolled | **−63.02px** | 168.22 / 456.53 / 294.25 | tidak | 1009/1009 |
| id | top | **−66.26px** | 165.86 / 472.75 / 298.39 | tidak | 1009/1009 |
| id | scrolled | **−75.27px** | 147.86 / 472.75 / 298.39 | tidak | 1009/1009 |

**Akar masalah**: `grid-cols-[1fr_auto_1fr]` memakai `1fr = minmax(auto, 1fr)`. Di 1024
min-content kolom kanan (language + theme + CTA: 294.25px EN / 298.39px ID) lebih besar
dari jatah setengah ruang sisa (240.3px top / 231.3px scrolled EN), sehingga kolom kanan
mengembang dan kolom kiri menyusut → nav bergeser ke kiri. Saat ini belum sampai overlap
(masih ada gap 12px) dan tidak overflow dokumen, tetapi center gagal di 1024.

Catatan simulasi di browser (CSS injection, belum mengubah kode): di 1024 dengan
`minmax(0,1fr)` + CTA disembunyikan di bawah `xl`, EN & ID top/scrolled memberi
`navCenterΔ = 0.00px`, `logoΔ = 0`, `actionsΔ = 0`, tanpa overlap/overflow; panel Explore
1024 tetap muat (lebar 768px, `left 120.5 → right 888.5` dalam viewport 1009px).

### 2.3 Mobile 768 & 390 (lolos)

| Viewport | Nav | Logo kiri | Toggle hamburger | Overflow | Sheet |
|---|---|---|---|---|---|
| 768 | hidden | 24px (Δ0) | 40px (`size-10`, kanan) | 753/753 | 729×633.3; nav 52px; kartu brand 65.5px; lang switcher 75.6px (tidak melebar); CTA 44px |
| 390 | hidden | 16px (Δ0) | 44px (`size-11`, kanan) | 375/390→390/390 | 366×633.3; item & blok brand lengkap; lang switcher 75.6px, tanpa `flex-1`; CTA 44px |

- Sheet 390: Escape menutup sheet, `aria-expanded` → `false`, fokus kembali ke tombol
  hamburger; tidak overflow (`scrollW 390 = clientW 390`).
- Sheet 768: `scrollW 753 = clientW 753`; tidak ada elemen terpotong.

### 2.4 Temuan lain (G8 target sentuh)

Target interaktif yang terukur < 40px:

| Kontrol | 1440 | 390 (dalam sheet) |
|---|---|---|
| Nav link (Home/About/Articles/Contact) | 36px tinggi | — |
| Trigger Explore | 36.9px tinggi | — |
| Pil EN/ID | 24px tinggi (37×24 / 32.6×24) | 24px tinggi |
| Theme toggle | 36×36 | 36×36 |
| CTA | 36px tinggi | 44px (sheet) |
| Hamburger | — | 44px (390) / 40px (768) |

Item mobile sheet lain sudah ≥ 40px (nav 52px, kartu brand 65.5px, CTA 44px).

### 2.5 Yang sudah benar (tidak disentuh)

- Panel Explore tidak ter-clip saat scrolled, posisi benar, 3 kartu lengkap, fokus/Escape
  oke, label berputar tanpa menggeser tengah nav → `division-menu.tsx` **tidak perlu diubah**.
- Urutan dan isi item, label CTA, route, palet/Wordmark, tinggi baris, animasi transisi.

## 3. Rencana perbaikan Batch 1 (minimal, hanya `site-header.tsx`)

| Kode | Perubahan | Alasan |
|---|---|---|
| P1 | `lg:grid-cols-[1fr_auto_1fr]` → `lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]` | Membuat dua kolom samping benar-benar sama lebar; menghilangkan ketergantungan pada min-content kolom kanan. 1280/1440 tidak berubah visual (sudah 0.00px). |
| P2 | CTA `className="hidden h-9 px-5 text-[0.8rem] lg:inline-flex"` → `xl:inline-flex` | Di 1024–1279 tombol CTA disembunyikan; klaster kanan tinggal language → theme (119.6px), nav center 0.00px EN/ID top & scrolled, tanpa mengetatkan pill nav/CTA. Di ≥1280 (xl) CTA muncul kembali di urutan yang sama. Link Contact tetap ada di nav untuk 1024–1279. |
| P3 (butuh persetujuan owner — D1) | Perluas area sentuh ke ≥ 40px tanpa mengubah tampilan: pseudo-element/inset untuk nav link (36→40), Explore (36.9→40), pil EN/ID (24→40), theme (36→40), CTA (36→40); di mobile sheet pil EN/ID & theme dinaikkan ke 40px (`min-h-10`) | Memenuhi G8. Tampilan visual pill/ikon tidak berubah (hanya hit area). Bila owner tidak mau, P3 dilewati dan dicatat sebagai gap G8 yang disetujui. |

**Alternatif yang ditolak (dengan angka):**

- Mengetatkan padding/gap nav + CTA hanya di `lg`: simulasi EN lolos tipis (sisa ~3px),
  tetapi ID scrolled masih overlap ~3.3px bahkan setelah kompresi agresif (px-2, gap 2px,
  Explore px-6, CTA px-3, pil px-2); margin terbaik hanya ~0.7px — rapuh dan mengubah
  proporsi pill di 1024.
- Menaikkan nav + CTA ke `xl` (nav hilang di 1024, muncul hamburger): menghilangkan nav
  desktop di 1024 — tidak diinginkan owner; P2 hanya memindah CTA sehingga 3 zona tetap
  ada di 1024.

**Trade-off P2 (keputusan D2)**: pada 1024–1279 tombol CTA kanan tidak tampil; pengguna
tetap punya link Contact di nav (dan di footer). Ini diizinkan G5 ("menaikkan breakpoint
nav/CTA ke `xl` dengan catatan keputusan"). Bila owner ingin CTA tetap di 1024, satu-satunya
jalan bersih adalah opsi kompresi di atas (ditolak karena rapuh) — mohon konfirmasi.

Batch 1 menyentuh `src/components/layout/site-header.tsx` dan satu kelas hit-area pada
trigger Explore di `src/components/layout/division-menu.tsx` (P3; tidak ada perubahan
perilaku panel). Tidak ada dependency baru, tidak ada perubahan copy/dictionary.

### 3.1 Hasil Batch 1 (terukur setelah build ulang)

Keputusan owner: **1–5 ya** (P3 dikerjakan, CTA pindah ke `xl`).

| Perubahan | Detail |
|---|---|
| P1 | `lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]` |
| P2 | CTA `xl:inline-flex` (hidden di 1024–1279) |
| P3 | Hit area ≥40px via pseudo-element: nav link `after:-inset-y-0.5` (40px), Explore `after:-inset-y-[3px]` (40.9px), pil EN/ID `before:-inset-y-2` (40px), theme `after:-inset-[3px]` (40×40), CTA `after:-inset-y-[3px]` (40px); ditto theme & pil di mobile sheet |

Matriks ulang (EN & ID, top & scrolled):

| Viewport | navCenterΔ | logoΔ | actionsΔ | overlap | CTA | Overflow |
|---|---|---|---|---|---|---|
| 1440 | 0.00px | 0 | 0 | tidak | tampil | 1425/1425 |
| 1280 | 0.00px | 0 | 0 | tidak | tampil | 1265/1265 |
| 1024 | **0.00px** | 0 | 0 | tidak | hidden (expected) | 1009/1009 |
| 768 | nav hidden | 0 | 0 | tidak | hidden | 753/753 |
| 390 | nav hidden | 0 | 0 | tidak | hidden | 390/390 |

- Panel Explore 1440/1280/1024 top & scrolled: 768×169.3px, 3 kartu, `aria-expanded="true"`,
  `inert=false`, `navCenterΔ` tetap 0.00px pada 4 sampel; 1024 panel `left 120.5 → right 888.5`
  (viewport 1009), tidak ter-clip.
- Keyboard: Tab order tetap logo → Home → Explore → About → Articles → Contact → EN → ID →
  theme → CTA; Enter membuka Explore, Tab masuk ke kartu `Sigma Professional`, Escape
  menutup & fokus kembali ke trigger.
- Mobile sheet 390: 366×633.3px; nav 52px, kartu brand 65.5px, CTA 44px; LanguageSwitcher
  75.6px (tanpa `flex-1`/`w-full`); Escape menutup + fokus kembali ke toggle; outside click
  & klik link menutup; overflow 390/390. Sheet 768: 729×633.3px, overflow 753/753.
- Hit area efektif (diukur `::after/::before` + `elementFromPoint`): nav link 40px, Explore
  40.9px, pil EN/ID 40px (24+16), theme 40×40, CTA 40px; di luar area itu tidak kena.
- Fungsional: theme toggle → `html.dark` + `localStorage.sigma-theme="dark"` persist setelah
  reload; klik ID di `/en/about` → `/id/about` + cookie `NEXT_LOCALE=id`; CTA `/contact`
  sesuai locale; `aria-current="page"` + underline aktif di About.
- `npx tsc --noEmit` OK, `npm run lint` 0 error, `npm run build` hijau
  (`.next/BUILD_ID` & `.next/prerender-manifest.json` ada).
- Bukti screenshot: `docs/review/navbar-three-zone/` (lihat README di sana). Catatan visual:
  di 1024 klaster kanan hanya language+theme (tanpa CTA), sehingga ruang kanan terlihat lebih
  lega — nav tetap geometris center 0.00px terhadap row.

### 3.2 Penyesuaian lanjutan (permintaan owner) — label CTA dipersingkat

Owner menilai tombol CTA kanan "Talk to the company" terlalu panjang sehingga klaster kanan
terlihat menyambung dengan menu tengah. Perubahan (hanya key `nav.contactCta`, EN+ID):

| File | Sebelum | Sesudah |
|---|---|---|
| `src/i18n/dictionaries/en.json` (`nav.contactCta`) | "Talk to the company" | **"Contact us"** |
| `src/i18n/dictionaries/id.json` (`nav.contactCta`) | "Hubungi perusahaan" | **"Hubungi kami"** |

Copy lain (hero/CTA home, brand page, 404) tidak diubah. Hasil ukur setelah build ulang:

| Viewport / locale | CTA width | Gap nav kanan → actions kiri | navCenterΔ | Overlap |
|---|---|---|---|---|
| 1440/1280 EN top | 166.7 → **109.0px** | 29.5 → **87.1px** | 0.00px | tidak |
| 1440/1280 EN scrolled | 109.0px | 94.1px | 0.00px | tidak |
| 1440/1280 ID top | 170.8 → **127.1px** | 17.2 → **60.9px** | 0.00px | tidak |
| 1440/1280 ID scrolled | 127.1px | 67.9px | 0.00px | tidak |
| 1024 EN/ID | hidden | 132.6 / 124.5px | 0.00px | tidak |
| 390 sheet | CTA full 324×44px "Contact us" | — | — | — |

- Hit area CTA tetap 40px (`::after` 40px, uji `elementFromPoint` ±1px kena).
- Mobile sheet: CTA teks "Contact us"/"Hubungi kami", tinggi 44px; LanguageSwitcher tetap
  75.6px (tidak melebar); overflow 390/390.
- Screenshot di `docs/review/navbar-three-zone/` sudah diperbarui dengan label baru.

## 4. Rencana verifikasi Batch 2 (QA akhir)

1. Build ulang (`npm run build`), pastikan `.next/BUILD_ID` &
   `.next/prerender-manifest.json` ada; `npx next start -p 3002` setelah cek
   `ss -ltnp | grep ':3001 '` (milik `manpower-web`) dan API `:3000` hidup.
2. Matriks ukur 1440/1280/1024/768/390 × EN/ID × top/scrolled: row/logo/nav/actions rect,
   `navCenterΔ ≤ 1px`, logoΔ/actionsΔ = 0 (border-inclusive), tidak overlap, nav 1 baris,
   `scrollWidth <= clientWidth`, tinggi 72/64, logo tidak keluar pill.
3. Panel Explore di 1440, 1280, 1024 (top & scrolled, hover + klik + keyboard): tidak
   ter-clip, posisi di bawah trigger, 3 kartu tampil, `navCenterΔ` tetap ≤1px saat label
   berputar, Escape menutup & fokus kembali.
4. Mobile 768/390: nav hidden, logo kiri, hamburger kanan ≥40px, tanpa overflow; sheet:
   item + 3 kartu brand + baris language/theme (LanguageSwitcher tidak melebar) + CTA;
   Escape/outside/klik link menutup; fokus kembali ke trigger untuk Escape.
5. Fungsional: `aria-current`/active underline, language EN/ID tetap di path + cookie
   `NEXT_LOCALE`, theme toggle mengubah `html.dark` dan persist setelah reload, CTA ke
   `/contact`, urutan Tab rapi; target sentuh ≥40px (bila P3 disetujui).
6. Bukti: screenshot before/after light+dark di 1440, 1024, 390 (top & scrolled; panel
   Explore; mobile sheet) di `docs/review/navbar-three-zone/` + README berisi angka ukur.
7. Kode: `npx tsc --noEmit`, `npm run lint` (target 0 error), `npm run build` hijau.

### 4.1 Hasil QA akhir Batch 2 (29 Des 2026)

- **Matriks ulang** 1440/1280/1024/768/390 × EN/ID × top/scrolled pada build final:
  `navCenterΔ` = **0.00px** di semua viewport desktop (EN & ID, top & scrolled); `logoΔ` = 0;
  `actionsΔ` = 0; tinggi row 72px/64px; logo `h-10`/`h-12` selalu di dalam row; nav 5 item
  satu baris (selisih center vertikal 0.01px); CTA tampil ≥1280 (109.0px EN / 127.1px ID),
  hidden di 1024; toggle mobile 40px (768) / 44px (390); overflow `1425/1425`, `1265/1265`,
  `1009/1009`, `753/753`, `390/390`.
- **Panel Explore** 1440/1280/1024 top & scrolled: hover membuka (`aria-expanded="true"`,
  `inert=false`), panel 768×169.3px di bawah trigger, 3 kartu brand + link "Compare all
  three", tidak ter-clip (tidak ada ancestor overflow yang memotong), dalam viewport
  (`left 328.5–1096.5` @1440, `248.5–1016.5` @1280, `120.5–888.5` @1024), `navCenterΔ` tetap
  0.00px pada 5 sampel; mouseleave menutup. Keyboard: Enter membuka, Tab masuk ke link panel,
  Escape menutup & fokus kembali ke trigger. Reduced motion: label tidak berputar, panel
  tetap buka/tutup normal.
- **Mobile sheet** 768/390 EN/ID: sheet 729×633.3px (768) / 366×633.3px (390); 4 nav link
  52px; 3 kartu brand 65.5px; LanguageSwitcher 75.6×30px (tidak melebar); theme 36px; CTA
  full-width 44px (`Contact us`/`Hubungi kami`); Escape menutup & fokus kembali ke toggle;
  outside click menutup; klik link Contact menutup menu dan navigasi ke `/en/contact` /
  `/id/contact`; overflow 753/753 & 390/390.
- **Fungsional**: `aria-current="page"` + underline hijau (`rgb(15,107,82)`, opacity 1) di
  About; language switch `/en/about` → `/id/about` + cookie `NEXT_LOCALE=id`, active
  "Tentang"; theme toggle `html.dark` + `localStorage.sigma-theme="dark"` persist setelah
  reload; CTA `/en/contact` (Contact us) & `/id/contact` (Hubungi kami); urutan Tab:
  skip-link → logo → Home → Explore → About → Articles → Contact → EN → ID → theme → CTA →
  konten; hit area: nav link 40px, Explore 40.9px, pil EN/ID 40px, theme ~40px, CTA 40px.
- **Screenshot final** (build 13:33) di `docs/review/navbar-three-zone/`: `after-1440-*`
  (top/scrolled light+dark, explore light), `after-1024-*` (top/scrolled light+dark, explore
  light), `after-390-*` (top/scrolled light+dark, sheet light+dark). Screenshot "before"
  tidak dibuat ulang; angka audit Batch 0 §2 menjadi bukti before (offset 1024 −54/…/−75px).
- **Kode**: `npx tsc --noEmit` OK, `npm run lint` 0 error, `npm run build` hijau;
  `.next/BUILD_ID` & `.next/prerender-manifest.json` ada (29 Des 13:33). File berubah:
  `src/components/layout/site-header.tsx`, `src/components/layout/division-menu.tsx`
  (1 kelas hit-area), `src/i18n/dictionaries/{en,id}.json` (`nav.contactCta`); tanpa
  dependency baru.

## 5. Risiko & mitigasi

| Risiko | Mitigasi |
|---|---|
| CTA hilang di 1024–1279 (P2) | Disetujui G5; Contact tetap di nav; 1280/1440 tidak berubah; catat di laporan. |
| `minmax(0,1fr)` membuat klaster kanan bisa menggeser/menimpa nav bila isinya bertambah panjang | QA mengukur overlap + `actionsΔ` di semua breakpoint; jangan tambah item kanan tanpa audit ulang. |
| P3 pseudo-element hit area bertabrakan dengan item sebelah | Verifikasi `getBoundingClientRect` + `elementFromPoint` di titik sudut; batasi ekspansi vertikal (pil horizontal tetap rapat 2–4px). |
| Pengukuran scrolled salah karena belum hidrasi | Tunggu hidrasi ±1,5–2 dtk + `Page.bringToFront()` sebelum `scrollTo`. |
| Port bentrok dengan `manpower-web` | Selalu cek `ss -ltnp` + `/proc/<pid>/cwd`; preview di `:3002`. |

## 6. Status pelaksanaan

| Batch | Status | Bukti |
|---|---|---|
| Batch 0 — audit & rencana | **selesai** | Angka §2 (1440/1280 center 0; 1024 offset −54/−63/−66/−75px; 768/390 & panel/sheet/keyboard lolos) |
| Batch 1 — perbaikan `site-header.tsx` + 1 kelas `division-menu.tsx` | **selesai (review owner)** | §3.1: 1024 navΔ 0.00px EN/ID top+scrolled; 1440/1280 tidak berubah; hit area 40–40.9px; panel/sheet/keyboard/fungsional lolos; tsc/lint/build hijau; screenshot di `docs/review/navbar-three-zone/` |
| Batch 2 — QA akhir, screenshot lengkap, build | **selesai** | §4.1: matriks 1440/1280/1024/768/390 EN+ID top+scrolled lolos (navΔ 0.00px, overflow 0); panel Explore, mobile sheet, keyboard, fungsional, reduced-motion lolos; screenshot final + README review diperbarui; tsc/lint/build hijau (13:33) |

## 7. Asumsi

- **A1**: P3 (hit area ≥40px) dikerjakan dengan ekspansi tak terlihat di desktop dan
  `min-h-10` di mobile sheet; bila owner menolak, P3 dilepas tanpa mengubah P1/P2.
- **A2**: CTA boleh tampil mulai `xl` (1280) — 1024–1279 tanpa CTA kanan (G5).
- **A3**: Tidak ada perubahan perilaku pada `division-menu.tsx` (hanya 1 kelas hit-area
  trigger Explore sesuai P3), copy, dictionary, route, footer, admin, atau halaman brand —
  kecuali key `nav.contactCta` (EN/ID) yang dipersingkat atas permintaan owner (§3.2).
