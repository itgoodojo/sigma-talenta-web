# Prompt — Rapikan Admin Console Sigma Talenta (Group) supaya Seragam dengan Admin Situs Brand

> Cara pakai: salin seluruh isi dokumen ini sebagai prompt untuk agent yang bekerja di repo
> **`sigma-talenta-web`** (portal grup + admin console pusat, `sigma-talenta.com`). Tulis rencana
> dulu di `sigma-talenta-web/docs/admin-parity-polish-plan.md`, lalu kerjakan bertahap dan
> berhenti untuk review tiap batch. Sebutkan asumsi (`A1`, `A2`, …) dan bukti terukur di laporan.

---

## 0. Tujuan (3 hal yang diminta owner)

1. **Terminologi seragam: "Users"** — modul akun admin di console grup memakai rute `/admin/users`
   tapi labelnya "Admins"; owner ingin semuanya konsisten memakai **"Users"** (dan seragam dengan
   admin situs brand).
2. **Panduan bisa di-download** — `/admin/panduan` di grup saat ini hanya halaman web; harus ada
   tombol **Download PDF** + file PDF yang di-generate dari sumber yang sama.
3. **Buat semirip mungkin** dengan admin `professional-web`, **termasuk switch theme
   (light/dark)** di console admin grup.

Referensi tampilan & perilaku (sumber kebenaran parity): repo **`professional-web`** —
`src/components/admin/app-sidebar.tsx`, `src/app/(admin)/admin/(protected)/layout.tsx`,
`src/components/theme-provider.tsx`, `src/components/theme-toggle.tsx`,
`src/content/admin-guide.json`, `scripts/generate-admin-guide-pdf.mjs`,
`src/app/globals.css` (blok `.admin-theme`, dark, `@media print`).

Warna & identitas tetap milik **Sigma Talenta Group** (hijau emerald `#0F6B52` / ink `#12332c`,
bukan emas/biru Professional). Lihat `docs/BRAND-COLORS.md`.

---

## 1. Keputusan yang dikunci

| # | Keputusan |
|---|---|
| D1 | **"Users" seragam**: ganti seluruh label UI "Admins" → "Users" di console grup (sidebar, topbar, judul halaman/metadata, heading, tombol `New user`/`Create user`, header tabel `User`, label statistik dashboard, teks panduan, FAQ). Rute `/admin/users` dan nama file (`users/*`, `user-form.tsx`) dipertahankan. Ikuti di `professional-web` sebagai follow-up (label UI saja; URL `/admin/admins` boleh tetap demi kompatibilitas). |
| D2 | **Panduan + PDF**: sumber panduan grup dijadikan JSON (`src/content/admin-guide.json` + wrapper `admin-guide.ts` dengan tipe) mengikuti skema `professional-web` (termasuk blok opsional `shortTitle`, `badge`, `flows`, `impact`), halaman `/admin/panduan` menampilkan semua blok + tombol **Download PDF**, dan PDF statis `public/docs/panduan-admin-sigma-talenta.pdf` di-generate oleh `scripts/generate-admin-guide-pdf.mjs` (adaptasi dari `professional-web`, cover pine `#12332c` + aksen emerald `#0F6B52`/`#58C79E`, emblem `public/brand/talenta-group/emblem-dark.svg`). |
| D3 | **Switch theme di admin**: aktifkan light/dark untuk seluruh `/admin/**` memakai `ThemeProvider` + `ThemeToggle` yang sudah ada (`next-themes`, storage key `sigma-theme`, default light), dengan pasangan token `.admin-theme` (terang) dan `.dark .admin-theme` (gelap) di `globals.css`, serta perluas `@custom-variant dark` ke `.admin-theme`. Sidebar tetap gelap (pine) di kedua tema. |
| D4 | **Parity, bukan tiru mentah**: struktur, komponen, dan perilaku admin grup dibuat semirip `professional-web` (shell, sidebar, topbar, user menu, cookie sidebar, force-password-change, ikon aksi, checklist password, TOC + print, dark mode), **tetapi modul tetap milik grup**: Dashboard, Articles, Brands, Clients, Team, Leads, Media, Activity, Users, Panduan. Jangan menambahkan Pages/Services/Industries/FAQs/Products. |
| D5 | **Aksi users**: tombol aksi tabel Users jadi ikon 32px (`Pencil` Edit, `KeyRound` Reset link; bila tersedia, `UserX`/`UserCheck` untuk status) dengan `aria-label` + `title`; halaman edit tetap memakai tombol Reset link berlabel. |
| D6 | **Policy password (kritis)**: validator BE `userCreateSchema` di `sigma-talenta-api/src/validators/user.ts` **sudah** diubah menuntut min 8 + huruf kecil + huruf besar + angka + karakter khusus. Form user grup saat ini tidak memvalidasinya (dan generator acaknya belum tentu memenuhi semua kategori) → wajib disamakan dengan `professional-web`: `src/lib/password.ts` + `password-requirements.tsx`, checklist live, tombol submit nonaktif saat lemah, generator yang dijamin memenuhi semua kategori, zod `.refine(isStrongPassword)` di server action. |

---

## 2. Current state → implikasi (semua sudah diverifikasi di kode)

| Fakta | Lokasi | Implikasi |
|---|---|---|
| Admin root sudah memakai `<div className="admin-theme …">`, **tetapi tanpa `ThemeProvider`**; `globals.css` hanya punya dark untuk `.site-theme` (`@custom-variant dark (&:is(.dark .site-theme *))`, komentar "admin console stays light"); tidak ada blok token `.admin-theme` | `sigma-talenta-web/src/app/(admin)/layout.tsx`, `src/app/globals.css` | Bungkus admin layout dengan `<ThemeProvider>` (pola `professional-web/src/app/(admin)/layout.tsx`), tambah blok `.admin-theme` + `.dark .admin-theme`, ubah custom-variant dark, tambah aturan canvas `html:has(.admin-theme)` / `html.dark:has(.admin-theme)`. |
| `ThemeProvider` & `ThemeToggle` sudah ada (dipakai situs publik; storage key `sigma-theme`; toggle ikon via CSS `dark:`) | `src/components/theme-provider.tsx`, `src/components/theme-toggle.tsx` | Reuse, jangan buat baru; hanya sesuaikan warna hover `brass` → `brand` bila perlu. |
| Layout protected admin grup: belum membaca cookie `sidebar_state` (`SidebarProvider` tanpa `defaultOpen`), belum ada `no-print` di header, belum ada `ThemeToggle` di topbar, belum ada `ForcePasswordChange` | `src/app/(admin)/admin/(protected)/layout.tsx` | Samakan dengan `professional-web`: `cookies().get("sidebar_state")?.value !== "false"` → `defaultOpen`, `no-print` pada header, `ThemeToggle` sebelum `UserMenu`; adaptasi `ForcePasswordChange` ke rute akun grup. |
| Sidebar grup: header = emblem + teks "SIGMA / TALENTA GROUP" langsung di atas sidebar (bukan chip putih berlogo horizontal), label grup `Overview / Portal / Inbox / Library / Administration / Bantuan`, item `Admins` (ikon `ShieldCheck`) → `/admin/users`, ada item `Change password` di sidebar; footer kartu user + Sign out (`h-9 rounded-full`) | `src/components/admin/app-sidebar.tsx` | Ganti label `Admins` → `Users` (ikon `UsersRound`), pindahkan `Change password` keluar dari sidebar (masuk UserMenu, seperti Professional), samakan polish sidebar: chip logo putih (horizontal → emblem saat collapse) + pill "Admin", label grup 10px uppercase tracking, footer `p-2.5` + Sign out `h-8 rounded-lg`, `SidebarContent className="gap-0"`, `SidebarGroup p-2` (lihat `professional-web/src/components/admin/app-sidebar.tsx`). |
| Topbar map: `users: "Admins"` | `src/components/admin/admin-topbar-title.tsx` | Ganti `users: "Users"`; tambah label `account`/`panduan` sesuai rute final. |
| UserMenu grup: View site, Change password (`/admin/account/password`), Sign out — tanpa Panduan | `src/components/admin/user-menu.tsx` | Samakan urutan & gaya Professional: **Account & password** → `/admin/account`, **Panduan** → `/admin/panduan`, **View site**, Sign out. |
| Halaman Users: `metadata.title = "Admins"`, H1 `Admins`, tombol `New admin`, tabel kolom Admin/Role/Brand/Status/Last login/Actions, aksi `Edit` (teks) + `<ResetLinkButton>` (teks), `limit: 50` tanpa pagination; `ResetLinkButton` langsung generate saat diklik lalu buka dialog | `src/app/(admin)/admin/(protected)/users/page.tsx`, `src/components/admin/reset-link-button.tsx`, `src/components/admin/user-form.tsx` | Ubah semua teks ke Users/User; aksi ikon (`iconOnly`); tambah pagination + toolbar seperti Professional (`list-toolbar.tsx`, `list-pagination.tsx`) atau adaptasi `simple-pagination.tsx` dengan `PAGE_SIZE` kecil; status toggle ikon bila menambah aksi status (opsional P1). |
| Form user: `randomPassword(16)` mengambil acak dari set karakter tanpa jaminan semua kategori; tidak ada `PasswordRequirements`; `createSchema.password` hanya `.min(8)`; password sudah dibaca mentah `String(formData.get("password") ?? "")` | `src/components/admin/user-form.tsx`, `src/actions/users.ts` | Tambah checklist live + tombol submit nonaktif + generator terjamin (salin pola `admin-form.tsx` `professional-web`) + zod `.refine(isStrongPassword)`; **tanpa ini, admin grup tidak bisa membuat user karena BE kini menolak password lemah (400)**. |
| Panduan grup: sumber TS 525 baris, 11 bagian (`dashboard, articles, brands, clients, team, leads, media, activity, admins, change-password, faq`), tipe tanpa `flows`/`impact`/`shortTitle`/`badge`; halaman 342 baris punya hero, chip TOC mobile, aside sticky desktop, section card, footer note | `src/content/admin-guide.ts`, `src/app/(admin)/admin/(protected)/panduan/page.tsx` | Konversi ke JSON + wrapper (skema Professional), tambah `shortTitle` tiap bagian, `flows` (mis. alur login pertama/ganti password, alur artikel draft→publish) dan tabel `impact` untuk aksi berisiko (unpublish artikel, nonaktifkan brand, hapus klien/tim/media, ubah role/status user, reset link) — semua berdasarkan perilaku kode, jangan mengarang. Render blok baru di halaman. |
| Belum ada tombol Download PDF, belum ada `scripts/`, belum ada print CSS di globals (`@media print` tidak ada) | `panduan/page.tsx`, `package.json`, `src/app/globals.css` | Tambah `ADMIN_GUIDE_PDF_PATH = "/docs/panduan-admin-sigma-talenta.pdf"`, tombol Download PDF di hero (pola Professional), kelas `panduan-print` (root), `no-print` (hero buttons, mobile TOC, aside TOC, footer note, header topbar), dan blok `@media print` (sembunyikan sidebar/`.no-print`, paksa token terang, `main padding 0`, tabel `min-width:0`, `break-inside: avoid`). |
| Rute reset grup: `/admin/reset-password/[token]` (path), bukan `?token=` seperti Professional | `src/app/(admin)/admin/(auth)/reset-password/[token]/` | **Pertahankan** format URL ini (link lama & `SITE_URL` builder di action users grup memakai path). Cukup samakan tampilan/komponen form reset (PasswordField + checklist sudah ada di repo). |
| Rute ganti password grup: `/admin/account/password` (target redirect login pertama `?first=1`, banner dashboard) | `src/app/(admin)/admin/(protected)/account/password/page.tsx` | Jangan putuskan alur ini. Untuk parity: tambah `/admin/account` (profil ringkas + `ChangePasswordForm` + `PasswordRequirements`), arahkan UserMenu ke sana, dan buat `/admin/account/password` tetap bekerja (render halaman sama / redirect sambil mempertahankan query `first=1`). Perbarui banner, panduan, dan dokumen. |
| Token admin grup: `:root` hijau/emerald + dark `.site-theme` (bg `#0a1512`, card `#10201b`, aksen `#58c79e`, `--group-blue` `#7a93f2`); tidak ada token admin | `src/app/globals.css` | Buat blok `.admin-theme` (terang) menyalin `:root` grup + `.dark .admin-theme` (gelap) dari palet grup; lihat §3 token. |
| Komponen Professional yang belum ada di grup | `professional-web/src/components/admin/` | `force-password-change.tsx`, `admin-status-button.tsx`, `list-toolbar.tsx`, `list-pagination.tsx`, `reset-link-dialog.tsx` (pola dialog + `iconOnly`); sudah ada di grup: `password-field.tsx`, `password-requirements.tsx`, `password.ts`, `user-menu.tsx`, `admin-topbar-title.tsx`, `status-badge.tsx`, `form-controls.tsx`, `delete-button.tsx`, `theme-provider.tsx`, `theme-toggle.tsx`, `page-header.tsx`, `empty-state.tsx`. |

---

## 3. Token warna admin tema terang & gelap (titik awal — verifikasi kontras)

Blok `.admin-theme` (terang) = identitas grup; blok `.dark .admin-theme` = gelap. Tambahkan
`color-scheme: dark` di blok gelap. Sidebar **tetap pine gelap** di kedua tema.

```css
.admin-theme {
  --background: #fbfaf7;
  --foreground: #14201c;
  --card: #ffffff;
  --card-foreground: #14201c;
  --popover: #ffffff;
  --popover-foreground: #14201c;
  --primary: #0f6b52;
  --primary-foreground: #ffffff;
  --secondary: #12332c;
  --secondary-foreground: #f1f7f3;
  --muted: #f1efe7;
  --muted-foreground: #55605a;
  --accent: #e6f0ea;
  --accent-foreground: #0a4d3b;
  --border: #e2ddd0;
  --input: #cbc5b7;
  --ring: #0f6b52;
  --brand: #0f6b52;
  --brand-deep: #0a4d3b;
  --brand-light: #9fd8c0;
  --group-blue: #002881;
  --sidebar: #0e2a24;
  --sidebar-foreground: #e7f1ec;
  --sidebar-primary: #0f6b52;
  --sidebar-primary-foreground: #ffffff;
  --sidebar-accent: rgba(255, 255, 255, 0.12);
  --sidebar-accent-foreground: #ffffff;
  --sidebar-border: #ffffff1a;
  --sidebar-ring: #0f6b52;
}

.dark .admin-theme {
  --background: #0a1512;
  --foreground: #e7f1ec;
  --card: #10201b;
  --card-foreground: #e7f1ec;
  --popover: #10201b;
  --popover-foreground: #e7f1ec;
  --primary: #58c79e;
  --primary-foreground: #06251c;
  --secondary: #e7f1ec;
  --secondary-foreground: #0a1512;
  --muted: #152923;
  --muted-foreground: #9fb3a9;
  --accent: #1b3a32;
  --accent-foreground: #9fd8c0;
  --border: #223c34;
  --input: #2c4a40;
  --ring: #58c79e;
  --brand: #58c79e;
  --brand-deep: #3fa982;
  --brand-light: #9fd8c0;
  --group-blue: #7a93f2;
  --sidebar: #0c211c;
  --sidebar-foreground: #e7f1ec;
  --sidebar-primary: #58c79e;
  --sidebar-primary-foreground: #06251c;
  --sidebar-accent: rgba(255, 255, 255, 0.14);
  --sidebar-accent-foreground: #ffffff;
  --sidebar-border: #ffffff1f;
  --sidebar-ring: #58c79e;
  color-scheme: dark;
}
```

Catatan: `--primary` gelap dipakai latar tombol (teks `--primary-foreground` gelap) dan
`--secondary` di Professional gelap dibuat terang (`#e3e7ee`) karena `text-secondary` dipakai
untuk heading di atas kartu gelap — jaga pola yang sama. Cek kontras teks utama ≥ 4.5:1 dan
pastikan badge (`StatusBadge`), tabel, dialog, dropdown, input, toast, dan chart tetap terbaca.

---

## 4. Batch pengerjaan (satu batch per review — tunggu "lanjutkan")

| Batch | Isi | Acceptance criteria | Review stop |
|---|---|---|---|
| **0** | **Rencana**: audit ulang repo (pastikan fakta §2 masih benar), tulis `docs/admin-parity-polish-plan.md` (keputusan D1–D6, fakta, batch, risiko, asumsi) | Rencana disetujui owner sebelum kode | ya |
| **1** | **Users seragam + policy password + aksi ikon**: rename UI `Admins` → `Users` di grup (sidebar, topbar, metadata/H1, tombol `New user`/`Create user`, header tabel, statistik dashboard, panduan, FAQ); `user-form` controlled + `PasswordRequirements` + generator terjamin + submit disabled; `actions/users.ts` zod `.refine(isStrongPassword)`; aksi tabel jadi ikon (`Pencil`, `KeyRound`, opsional status `UserX`/`UserCheck`); `ResetLinkButton` dapat `iconOnly` (dialog tetap; halaman edit tetap berlabel); opsional: pagination/toolbar seperti Professional | Buat user lemah di UI → checklist merah + tombol disabled; Generate → 5/5 aturan, submit sukses; BE menolak lemah (400) dan menerima kuat; tabel users aksi ikon punya aria-label/title; grep `"Admins"` di `src/` kosong (kecuali dokumen sejarah); `tsc/lint/build` hijau; `npm test` BE hijau | ya |
| **2** | **Theme switch admin**: `ThemeProvider` di `(admin)/layout.tsx`; blok `.admin-theme` + `.dark .admin-theme` di `globals.css`; `@custom-variant dark` mencakup `.admin-theme`; `html:has(.admin-theme)` background; `ThemeToggle` di topbar protected (+ opsional di halaman login/reset); token dark untuk semua komponen admin; sidebar tetap pine; pastikan halaman login/reset ikut ber-theme | Toggle di topbar mengganti tema; `localStorage.sigma-theme` bertahan setelah reload; dark mode: seluruh halaman admin (dashboard, artikel editor + bubble menu Tiptap, tabel, dialog, form, toast, panduan) terbaca, tidak ada teks gelap di atas gelap; light mode tidak berubah dari palet grup; kontras dicek; screenshot 1440 & 390 untuk kedua tema | ya |
| **3** | **Shell parity**: sidebar chip logo putih (horizontal → emblem) + pill Admin, label grup & footer kartu seperti Professional; cookie `sidebar_state` → `defaultOpen`; header `no-print`; UserMenu (Account & password → `/admin/account`, Panduan, View site, Sign out); buat `/admin/account` (profil + ganti password) dan jaga `/admin/account/password?first=1` tetap jalan; adaptasi `ForcePasswordChange` (atau pertahankan banner + redirect yang ada dengan UX setara); hapus item `Change password` dari sidebar | Sidebar expanded 256px / collapsed 48px (rail, Ctrl/Cmd+B, tooltip), cookie bertahan setelah reload; UserMenu semua item berfungsi; `/admin/account` & `/admin/account/password?first=1` keduanya valid; login pertama `mustChangePassword` diarahkan ke ganti password; overflow 390 = 0; tidak ada modul grup yang hilang | ya |
| **4** | **Panduan + PDF**: konversi `admin-guide.ts` → `admin-guide.json` + wrapper (skema Professional + `shortTitle`/`badge`/`flows`/`impact`), tambah `flows` & `impact` yang akurat, render blok baru di halaman, tombol **Download PDF**, `scripts/generate-admin-guide-pdf.mjs` adaptasi (cover pine/emerald, emblem talenta-group, margin `@page 18mm 17mm 20mm` + named page cover `margin: 0`, tanpa footer dokumen), generate `public/docs/panduan-admin-sigma-talenta.pdf`, print CSS + kelas `panduan-print`/`no-print`, ganti bagian `Admins` → `Users` dan tambah catatan theme/PDF | `/admin/panduan` 200; tombol Download PDF → 200 `application/pdf`; `pdfinfo` A4 & margin konsisten tiap halaman (cek `pdftoppm` + contact sheet, tidak ada halaman kosong di belakang); semua bagian + impact + flow + FAQ ada di teks PDF; emulasi print (794×1123) menyembunyikan sidebar/TOC/tombol & `main padding: 0`; panduan menyebut Users (bukan Admins) dan tema gelap | ya |
| **5** | **QA akhir + docs + follow-up**: checklist §5, README/docs (`DESIGN`/panduan regenerate PDF, env, alat QA), screenshot bukti, dan follow-up rename label `Admins` → `Users` di `professional-web` (sidebar, topbar, metadata/H1, tombol, panduan JSON + regenerate PDF, README) serta update `docs/prompt-manpower-hospitality.md` agar situs saudara ikut memakai "Users" | Semua checklist §5 lulus; `professional-web` tetap `tsc/lint/build` hijau setelah rename label (URL `/admin/admins` tidak berubah); PDF professional ter-regenerate | ya |

---

## 5. Definition of Done

**Terminologi Users**
- [ ] Sidebar grup: item `Users` (rute `/admin/users`), topbar `Users`, H1 & `metadata.title` Users,
      tombol `New user` / `Create user`, tabel header `User`, statistik dashboard `Users`,
      panduan bagian `Users — Kelola akun pengguna`; tidak ada label "Admins" di UI (grep `src/`).
- [ ] `professional-web` mengikuti label yang sama (URL boleh tetap `/admin/admins`).

**Users page parity**
- [ ] Aksi tabel ikon 32px rounded-full: `Pencil` (edit), `KeyRound` (reset link), opsional
      `UserX`/`UserCheck` (status) — semua dengan `aria-label` + `title`; halaman edit tetap
      berlabel; `ResetLinkButton` punya `iconOnly`.
- [ ] Form user: checklist policy live (min 8, lowercase, uppercase, number, special), tombol
      submit nonaktif saat lemah, `Generate` dijamin memenuhi semua kategori, password dikirim
      mentah (tidak di-trim); action zod `.refine(isStrongPassword)`.
- [ ] Pagination/toolbar tabel seperti Professional (atau `simple-pagination` dengan `PAGE_SIZE`).

**Theme switch**
- [ ] `/admin/**` (termasuk login & reset-password) terbungkus `ThemeProvider` dan berubah tema
      lewat `ThemeToggle` di topbar; pilihan bertahan (`localStorage.sigma-theme`).
- [ ] `.admin-theme` terang & `.dark .admin-theme` gelap didefinisikan; `@custom-variant dark`
      mencakup `.admin-theme`; semua komponen admin (editor, tabel, dialog, dropdown, toast, badge)
      benar di kedua tema; kontras teks utama ≥ 4.5:1.
- [ ] Palet mengikuti identitas grup (emerald/pine), **bukan** emas/biru Professional; sidebar
      tetap gelap di kedua tema.

**Shell parity**
- [ ] Sidebar: chip logo putih horizontal (collapsed = emblem), pill `Admin`, grup & label seragam,
      aktif jelas, rail collapse 48px + tooltip, footer kartu user + Sign out (`h-8 rounded-lg`).
- [ ] Cookie `sidebar_state` dipulihkan server-side (`defaultOpen`); header admin `no-print`.
- [ ] UserMenu: Account & password (`/admin/account`), Panduan, View site, Sign out.
- [ ] `/admin/account` (profil + ganti password) tersedia; `/admin/account/password` (termasuk
      `?first=1`) tetap berfungsi/redirect; item `Change password` tidak lagi di sidebar;
      `ForcePasswordChange`/redirect login pertama bekerja.

**Panduan + PDF**
- [ ] `src/content/admin-guide.json` + `admin-guide.ts` (skema sama dengan Professional, termasuk
      `flows`/`impact` opsional); halaman `panduan` merender semua blok; tombol Download PDF ada.
- [ ] `public/docs/panduan-admin-sigma-talenta.pdf` di-generate `scripts/generate-admin-guide-pdf.mjs`,
      A4, margin konsisten tiap halaman, cover full-bleed pine/emerald, tidak ada halaman kosong di
      belakang; teks lengkap (`pdftotext`) & visual (`pdftoppm`).
- [ ] Print CSS `@media print` + kelas `panduan-print`/`no-print`; emulasi print bersih.

**Kualitas**
- [ ] `npx tsc --noEmit`, `npm run lint` (0 error), `npm run build` hijau; BE `npm run typecheck` &
      `npm test` hijau bila action/validator disentuh.
- [ ] README/docs grup diperbarui (cara regenerasi PDF, tema, Users, akun); tidak ada
      file yang dihapus tanpa izin; tidak ada secret/token di kode, dokumen, atau log.

---

## 6. Resep verifikasi & QA

```bash
cd sigma-talenta-web
npx tsc --noEmit -p tsconfig.json
npm run lint
npm run build
grep -rn '"Admins"\|>Admins<\|Admins —' src   # harus kosong / hanya teks sejarah
node scripts/generate-admin-guide-pdf.mjs
pdfinfo public/docs/panduan-admin-sigma-talenta.pdf | grep -E "Pages|Page size"
pdftotext public/docs/panduan-admin-sigma-talenta.pdf - | head -60
```

QA browser:
- Login SUPER_ADMIN (`super@sigma-talenta.com` di dev; kredensial di `sigma-talenta-api/.env`
  test seed — **jangan pernah mencetak password/secret/token ke output**). Untuk QA bisa buat
  cookie `token` via login API lalu set lewat CDP; panggil `cdp('Page.bringToFront')` sebelum
  mengisi form (tab tersembunyi = hidrasi React tidak jalan, halaman macet "Loading…").
- Theme: klik toggle → cek `document.documentElement.classList.contains('dark')`, reload → tetap;
  cek warna latar/teks di dashboard, artikel (Tiptap + bubble menu), dialog delete, dropdown
  user, panduan, login & reset; screenshot terang & gelap 1440 + 390; hitung kontras teks utama.
- Users: buat user dengan password lemah lewat UI (checklist + submit disabled), klik Generate
  (5/5 aturan, submit aktif), submit; cek tabel aksi ikon (3 tombol/2 tombol) aria-label/title;
  dialog Reset link (generate → URL tampil sekali, copy); nonaktifkan/aktifkan bila ada.
- Panduan: semua bagian + TOC + blok flow/impact baru; tombol Download PDF (HEAD 200
  `application/pdf`); `Emulation.setEmulatedMedia media=print` di 794×1123 → sidebar/topbar/TOC/
  tombol `display:none`, `main padding 0`, overflow 0; screenshot.
- Responsif: overflow horizontal 0 di 1440 & 390; dark mode juga dicek di 390.
- Bersihkan user/lead/token QA yang dibuat; matikan server QA.

---

## 7. Pitfalls & preferensi owner

- **Jangan cetak/commit secret** (`.env`, JWT, password); QA pakai sesi sementara lalu hapus.
- **Jangan hapus file/fitur tanpa izin**; jangan sentuh bagian publik situs/portal yang tidak
  berkaitan; landing page punya styling sendiri.
- **Jangan menyalin warna Professional** (navy/emas) — pakai palet grup (pine/emerald) dan
  `--group-blue` untuk aksen biru TSN.
- **Istilah "brand"**, bukan "divisi/division"; nama brand pendek `Sigma Professional`,
  `Sigma Manpower`, `Sigma Hospitality`.
- **Rute yang tidak boleh berubah diam-diam**: `/admin/users`, `/admin/reset-password/[token]`,
  `/admin/account/password?first=1`, `/admin/panduan`, `/admin/chapters` (Brands), `/admin/team`,
  `/admin/clients`, `/admin/leads`, `/admin/media`, `/admin/activity`, `/admin/articles`.
- **`menu-admin`**: modul Services/Pages/Industries/FAQs/Products ada di admin situs brand,
  bukan di admin grup — jangan dipindahkan.
- **Next 16**: `cookies()` async; `proxy.ts` guard `/admin/*` mengecualikan halaman auth yang
  relevan; `next/image` pakai `loading="eager"`; `revalidateTag(tag, { expire: 0 })`; build
  inkremental bisa menyimpan HTML lama → build bersih bila perlu; `next dev` menolak instance
  kedua (pakai `next build` + `next start -p <port lain>`).
- **Owner menyukai proses bertahap**: rencana tertulis → satu batch per review → laporan bukti
  terukur (angka, curl, screenshot) → tunggu "lanjutkan". Percakapan & panduan Bahasa Indonesia;
  UI admin Inggris.
- **Hindari AI-slop UI**: tanpa badge/ornamen/deret angka dekoratif tanpa fungsi; ikuti token &
  komponen repo.
- Konsistensi lintas repo: setelah mengubah label/panduan di grup, perbarui `professional-web`
  (label Users, PDF ter-regenerate) dan `docs/prompt-manpower-hospitality.md` agar situs saudara
  ikut seragam. Catat di laporan bila cross-repo belum dikerjakan.

---

## 8. File referensi

| Repo | File | Untuk |
|---|---|---|
| `sigma-talenta-web` | `src/app/(admin)/layout.tsx`, `(admin)/admin/(protected)/layout.tsx` | tema & shell admin |
| | `src/app/globals.css` | token `:root`, `.site-theme` dark, `@custom-variant dark`, target `.admin-theme` + `@media print` |
| | `src/components/admin/app-sidebar.tsx`, `admin-topbar-title.tsx`, `user-menu.tsx` | parity navigasi & akun |
| | `src/components/admin/user-form.tsx`, `reset-link-button.tsx`, `password-field.tsx`, `password-requirements.tsx`, `change-password-form.tsx` | Users & password |
| | `src/actions/users.ts` | zod create/update + reset link (`SITE_URL` path reset) |
| | `src/content/admin-guide.ts`, `(protected)/panduan/page.tsx` | panduan → JSON + blok baru + Download PDF |
| | `docs/BRAND-COLORS.md`, `docs/admin-users-articles-sidebar-plan.md` | palet & sejarah keputusan admin |
| `professional-web` | `src/components/admin/app-sidebar.tsx`, `admin-topbar-title.tsx`, `user-menu.tsx`, `force-password-change.tsx`, `reset-link-dialog.tsx`, `admin-status-button.tsx`, `list-toolbar.tsx`, `list-pagination.tsx`, `article-form.tsx`, `admin-form.tsx` | **acuan parity** (salin pola, ganti konfigurasi/ warna brand) |
| | `src/components/theme-provider.tsx`, `theme-toggle.tsx`, `(admin)/layout.tsx` | pola ThemeProvider admin |
| | `src/app/globals.css` | `.admin-theme` light/dark, `@custom-variant dark`, `@media print` |
| | `src/content/admin-guide.json` + `.ts`, `scripts/generate-admin-guide-pdf.mjs`, `(protected)/panduan/page.tsx` | skema panduan + generator PDF (cover, margin, flow/impact, print) |
| | `src/lib/password.ts`, `docs/admin-password-actions-products-plan.md` | policy password & keputusan terbaru |
| `sigma-talenta-api` | `src/validators/user.ts`, `src/utils/passwordPolicy.ts` | policy BE (kuat, sudah menolak password lemah saat create user) |
