# Prompt — Kunci & Rapikan Navbar 3-Zona Sigma Talenta Group (logo kiri · menu tengah · kontrol kanan)

> Cara pakai: salin seluruh isi dokumen ini sebagai prompt untuk agent yang bekerja di repo
> `/home/popdev/Documents/2026/dev/sigma/sigma-talenta-web` (portal grup `sigma-talenta.com`,
> produk `MAIN`). Tulis rencana dulu di `docs/navbar-three-zone-plan.md`, kerjakan bertahap, dan
> berhenti tiap batch untuk review owner. Ukur dengan browser, bukan hanya dari kode.

---

## 1. Tujuan

Navbar desktop Sigma Talenta Group **sudah memakai grid 3 zona** di breakpoint `lg`
(`grid-cols-[1fr_auto_1fr]`). Tugas ini adalah **mengunci, merapikan, dan membuktikan** komposisi
yang disukai owner — bukan mendesain ulang:

| Zona | Isi | Syarat |
|---|---|---|
| Kiri | Wordmark Sigma Talenta Group (`Wordmark` — artwork horizontal resmi) | rata kiri dengan tepi `Container`, tinggi mengikuti state |
| Tengah | Menu utama: **Home · Explore (menu 3 brand / `DivisionMenu`) · About · Articles · Contact** | benar-benar di tengah baris (`navCenterX == rowCenterX` ±1px), tidak bergeser saat label Explore berputar/panel dibuka |
| Kanan | Language switcher (EN/ID) → Theme toggle → tombol CTA (`Talk to the company` / `Hubungi perusahaan` → `/contact`) | rata kanan dengan tepi `Container`, urutan tidak berubah |

**Catatan penting:** portal grup tidak punya halaman/route FAQ. "Home sampai FAQ" dari owner adalah
deskripsi posisi navbar secara umum — **jangan menambah route/menu FAQ baru**. Item tengah tetap
memakai menu yang sudah ada di repo ini (`NAV` + `DivisionMenu`).

Dialek visual grup tidak berubah: institutional holding (pine `#12332C` / emerald `#0F6B52` /
cream, kartu kalem, whitespace lega, TSN blue `--group-blue` sebagai anchor), **tanpa** aksen brand
anak (merah/teal) di chrome header.

---

## 2. Kondisi repo sekarang (fakta terverifikasi)

- File header: `src/components/layout/site-header.tsx` (client component; `useI18n`, `usePathname`,
  `useSyncExternalStore` untuk `scrolled`, ref `headerRef` & `toggleRef`).
- Baris header:
  `relative mx-auto grid w-full max-w-6xl grid-cols-[1fr_auto] items-center gap-3 transition-all duration-300 lg:grid-cols-[1fr_auto_1fr]`
  - state belum scroll: `h-[4.5rem] px-4 sm:px-6` (72px);
  - state scrolled (`scrollY > 12`): `h-16 rounded-2xl border border-border/70 bg-background/95 px-3 shadow-[…] backdrop-blur-xl sm:px-4`
    (pill morph, dibungkus wrapper `px-3 pt-2 sm:px-4`).
  - `relative` pada baris diperlukan oleh panel `DivisionMenu` (absolute di dalam baris).
- Kolom kiri: `<Link href={localePath(locale, "/")}>` berisi `<Wordmark className={scrolled ? "h-9 sm:h-10" : "h-10 sm:h-12"} />`,
  `justify-self-start`, `shrink-0`.
- Kolom tengah (`hidden lg:flex justify-self-center`): `NavLink` Home, `<DivisionMenu locale dict />`,
  lalu `NAV.map` = `about` (`/about`), `blog` (`/blog`), `contact` (`/contact`) — label dari
  `dict.nav` (`Home`, `Explore`, `About`, `Articles`, `Contact` untuk EN). `NavLink` memakai pill
  `rounded-full px-3 py-2 text-sm font-medium` + underline `bg-brand` + `aria-current="page"`.
- `DivisionMenu` (`src/components/layout/division-menu.tsx`): trigger pill "Explore"/"Jelajahi"
  (`dict.nav.explore`) dengan label yang berganti-ganti nama brand saat panel terbuka; panel glass
  absolute di bawah trigger berisi 3 kartu brand; perilaku hover/click, Escape → fokus kembali ke
  trigger, `inert` saat tertutup, hover-close delay. **Jangan merusak ini.**
- Kolom kanan (`flex items-center gap-1.5 justify-self-end sm:gap-2`):
  `LanguageSwitcher` (`hidden sm:flex`; pill `bg-brand text-white` untuk aktif, `onClick`
  `rememberLocale` → cookie `NEXT_LOCALE`), `ThemeToggle` (`hidden sm:grid`), `Button asChild
  variant="brand" size="cta"` `className="hidden h-9 px-5 text-[0.8rem] lg:inline-flex"` berisi
  `<Link href={localePath(locale, "/contact")}>{dict.nav.contactCta}</Link>`, lalu trigger mobile
  `size-11 sm:size-10 lg:hidden` (`aria-expanded`, `aria-controls="mobile-menu"`, ref `toggleRef`).
- Mobile sheet (< `lg`): overlay + panel `#mobile-menu` fixed `inset-x-3 top-[4.5rem]`, berisi nav
  (Home, About, Blog, Contact), blok 3 kartu brand (`CHAPTER_LOGOS[slug].emblem` watermark),
  baris `LanguageSwitcher` + `ThemeToggle` (`justify-between`; **LanguageSwitcher tanpa `flex-1`**
  — pernah dilaporkan owner melebar), CTA full-width. Close on route change, Escape (fokus balik ke
  trigger), outside pointerdown. Semua perilaku ini harus tetap lolos uji.
- `Container` = `mx-auto w-full max-w-6xl px-4 sm:px-6`. `Wordmark` merender artwork horizontal
  (bukan teks HTML) dengan gambar light/dark.
- Ruang lingkup yang **tidak** disentuh: admin (`src/app/(admin)`), halaman brand
  (`/{locale}/[chapter]`), blog/contact/about content, footer, dictionary copy, `proxy.ts`, `og`,
  sitemap, seed/CMS.

---

## 3. Keputusan yang dikunci

| # | Keputusan |
|---|---|
| G1 | **Pertahankan grid 3 zona** `lg:grid-cols-[1fr_auto_1fr]` (mobile `grid-cols-[1fr_auto]`): logo `justify-self-start`, nav `justify-self-center`, klaster kontrol `justify-self-end`. Jangan kembali ke flex `justify-between`. |
| G2 | **Nav harus benar-benar center** di 1440, 1280, **dan 1024**, pada state belum scroll maupun scrolled: `|navCenterX - rowCenterX| ≤ 1px`. Logo harus menempel tepi kiri konten (`row.left + padding`), klaster kanan menempel tepi kanan konten. |
| G3 | **Item tengah tidak berubah**: Home, Explore (`DivisionMenu`), About, Articles, Contact — urutan, label, ikon/underline, `aria-current` tetap. Tidak ada FAQ baru; tidak ada menu baru. |
| G4 | **Urutan kanan tidak berubah**: language switcher → theme toggle → CTA. CTA tetap `dict.nav.contactCta` → `/contact` (jangan ganti label menjadi "Talk to our team" tanpa persetujuan owner; itu perubahan copy EN+ID terpisah). |
| G5 | **Perbaiki hanya bila ada masalah nyata** yang ditemukan saat audit: mis. overlap/wrap di 1024 (5 item tengah: Home + Explore + About + Articles + Contact vs logo + language + theme + CTA), label Explore yang berganti nama membuat lebar nav berubah (trigger sudah memesan padding `px-8`; pertahankan `textCX === buttonCX`), nav tidak center setelah scroll, CTA/trigger terpotong, panel `DivisionMenu` ter-clip oleh pill scrolled. Jika 1024 tidak muat: boleh mengetatkan padding/gap nav atau menaikkan breakpoint nav/CTA ke `xl` **dengan catatan keputusan**, asal 1280/1440 tetap 3 zona dan 1024 tidak overlap/overflow. |
| G6 | **Jangan mengubah dialek visual**: palet grup, font, radius pill, tinggi baris (72px → 64px scrolled), `Wordmark`, glass panel Explore, kartu brand, animasi transisi. Tidak ada badge/label mikro/eyebrow baru. |
| G7 | **Mobile < `lg` tetap seperti sekarang**: logo kiri, klaster kanan (language/theme yang selama ini visible di sm+ atau sesuai kondisi sekarang), trigger hamburger paling kanan; nav hidden. Mobile sheet: semua item & blok brand, tombol tutup, Escape/outside/route-close, fokus trigger, CTA full-width, LanguageSwitcher tidak `flex-1`. |
| G8 | **Aksesibilitas**: `aria-label` nav dari `dict.nav.primary`; `aria-expanded`/`aria-controls` sinkron; fokus keyboard terlihat pada logo, link, trigger Explore, language, theme, CTA, hamburger; target sentuh ≥ 40px; tidak ada jebakan fokus di panel Explore/mobile sheet. |
| G9 | **Tidak ada perubahan copy/dictionary**, kecuali owner meminta eksplisit. Jangan mengubah `rememberLocale`, `switchLocalePath`, atau logika `scrolled`. |

---

## 4. Batch kerja (berhenti untuk review tiap batch)

- **Batch 0 — audit & rencana**: ukur kondisi sekarang di 1440/1280/1024 (center offset nav, tepi
  logo/klaster kanan, tinggi, state scrolled, panel Explore terbuka, tidak ada overflow), lalu tulis
  `docs/navbar-three-zone-plan.md` berisi temuan + daftar perbaikan konkret (jika ada) + risiko.
  Berhenti untuk review. **Jika hasil audit sudah 100% memenuhi G1–G8**, tulis itu di laporan
  (dengan angka) dan jangan mengubah kode untuk "menyentuh" file.
- **Batch 1 — perbaikan** (hanya jika Batch 0 menemukan gap): ubah `src/components/layout/site-header.tsx`
  (dan `division-menu.tsx` hanya jika perlu perbaikan clip/posisi) seminimal mungkin; jangan
  menyentuh file lain selain docs. Verifikasi §5, laporkan angka + screenshot.
- **Batch 2 — QA akhir**: ulangi matriks ukur + keyboard + mobile sheet + build; perbarui README
  bukti di `docs/review/navbar-three-zone/`. Selesai.

---

## 5. Verifikasi & Definition of Done

QA lokal (repo ini punya fallback konten statis bila API mati, tetapi build tetap memanggil API —
pastikan API hidup di port yang dirujuk `.env.local`):

1. Cek `.env.local` ada `NEXT_PUBLIC_API_URL` & `NEXT_PUBLIC_SITE_URL`. **Peringatan port**: 3001
   dipakai bergantian oleh `sigma-talenta-web` dan `professional-web` — cek
   `ss -ltnp | grep ':3001 '` + `/proc/<pid>/cwd` sebelum mematikan/menjalankan server; pakai port
   spare (mis. 3002) untuk preview. `NEXT_PUBLIC_*` di-inline saat build → rebuild setelah ubah env.
2. `npx next build` (bukan `next dev` di port owner), lalu `npx next start -p 3002`; buka `/en` dan
   `/id`. Pastikan `curl -s http://localhost:3000/api/public/chapters?limit=1 -H 'X-Product: MAIN'`
   (atau port API di `.env.local`) merespons sebelum build.
3. Ukur di 1440, 1280, 1024, 768, 390 (`Page.bringToFront()` dulu):
   - `row`, `logo`, `nav`, `actions` rect; `navCenterX == rowCenterX` ±1px; logo left == tepi konten;
     actions right == tepi konten; tidak overlap; nav 1 baris; `scrollWidth <= clientWidth`.
   - State scrolled (`scrollTo({top:400, behavior:"instant"})`, tunggu ~350ms): tinggi 64px, pill,
     nav tetap center ±1px, logo & CTA tetap di dalam pill, tinggi logo tidak melorot keluar baris.
   - Buka panel **Explore** (hover & klik, juga keyboard): panel tidak ter-clip di state scrolled,
     posisi di bawah trigger, kartu 3 brand tampil lengkap, Escape menutup + fokus kembali ke
     trigger; saat panel terbuka label trigger berputar tanpa menggeser nav center (ukur ulang
     `navCenterX`).
   - 768/390: nav tidak tampil, logo kiri, trigger hamburger kanan (44px), tidak overflow; buka
     sheet: item nav + 3 kartu brand + baris language/theme (LanguageSwitcher tidak melebar penuh)
     + CTA; Escape/outside/klik link menutup; fokus kembali ke trigger untuk Escape.
4. Fungsional: klik tiap link nav/`active underline`/`aria-current`; language EN/ID tetap di path
   yang sama + cookie `NEXT_LOCALE`; theme toggle mengubah `html.dark` dan persist setelah reload;
   CTA menuju `/contact`; Tab order rapi (logo → Home → Explore → About → Articles → Contact →
   language → theme → CTA → menu).
5. Bukti: screenshot before/after light+dark di 1440, 1024, 390 (top & scrolled; panel Explore
   terbuka; mobile sheet) di `docs/review/navbar-three-zone/` + README berisi angka ukur.
6. Kode: `npx tsc --noEmit`, `npm run lint` (0 error; catat warning baseline bila ada),
   `npm run build` hijau, `.next/BUILD_ID` & `.next/prerender-manifest.json` ada. Jangan
   menambah dependency baru.
7. Laporan: daftar file diubah (atau "tidak ada perubahan kode — audit bersih"), angka ukur,
   screenshot, catatan keputusan 1024, sisa pekerjaan.

Pitfall:
- Jangan pakai `el.click()` untuk trigger Radix/Dropdown; `DivisionMenu` ini custom (hover/click) —
  uji dengan pointer/keyboard nyata dan verifikasi `aria-expanded`/atribut panel.
- Jangan bandingkan overflow dengan `window.innerWidth` di emulasi mobile — pakai
  `documentElement.scrollWidth` vs `clientWidth`.
- Sticky header menutupi konten yang di-scroll ke paling atas — ambil screenshot dengan offset
  ~90px; `html { scroll-behavior: smooth }` → pakai `behavior: "instant"` di script QA.
- `docs/ADMIN-CONSOLE.md`/dokumen lain jangan diubah; task ini publik header saja.
- Jangan mencetak token/secret; jangan commit tanpa diminta.

---

## 6. Definition of Done (ringkas)

- [ ] Audit 1440/1280/1024 membuktikan 3 zona (logo kiri · nav tengah ±1px · kontrol kanan):
      language → theme → CTA, baik state top maupun scrolled.
- [ ] Tidak ada overlap/wrap/overflow; panel Explore & mobile sheet tidak rusak; 768/390 tetap benar.
- [ ] Teks/label/route/CTA tidak berubah; FAQ tidak ditambahkan; palet/font/Wordmark tetap.
- [ ] Keyboard + fokus + `aria-current`/`aria-expanded` lolos; language/theme/CTA berfungsi.
- [ ] Bila ada perubahan kode: hanya `site-header.tsx` (dan `division-menu.tsx` bila perlu).
- [ ] `tsc` OK, `lint` 0 error, `build` hijau; screenshot + angka di `docs/review/navbar-three-zone/`.
