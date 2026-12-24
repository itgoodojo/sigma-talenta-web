# Admin Parity Polish — QA Checklist & Evidence

Checklist akhir untuk `docs/prompt-group-admin-polish.md` (Batch 1–5) beserta bukti verifikasi.

## Perintah verifikasi

```bash
# Group admin console (sigma-talenta-web)
cd sigma-talenta-web
npx tsc --noEmit -p tsconfig.json
npm run lint
npm run build

# PDF panduan (butuh Chrome/Chromium lokal; CHROME_BIN bisa dioverride)
npm run pdf:guide
pdfinfo public/docs/panduan-admin-sigma-talenta.pdf | grep -E "Pages|Page size"
pdftotext public/docs/panduan-admin-sigma-talenta.pdf - | head -60

# Grep label terlarang di UI group (harus kosong)
grep -rn '"Admins"\|>Admins<\|Admins —\|New admin\|Create admin\|Save admin' src

# Repo brand Professional (follow-up label saja; rute /admin/admins tidak berubah)
cd ../professional-web
npx tsc --noEmit -p tsconfig.json
npm run lint
npm run build
node scripts/generate-admin-guide-pdf.mjs
```

QA browser lokal: jalankan group app pada port bebas (mis. `npm run build && npm run start -- -p 3002`)
karena port 3001 bisa dipakai app lain. Untuk halaman yang memakai Suspense/streaming, panggil
`Page.bringToFront` di CDP sebelum verifikasi karena tab tersembunyi menunda hidrasi React.
Kredensial QA dibuat sementara lewat API lalu dihapus kembali; tidak ada token/password yang disimpan.

## Checklist hasil

### Terminologi Users
- [x] Sidebar group: item **Users** (rute `/admin/users`, ikon `UsersRound`), topbar `Users`,
      H1 & `metadata.title` "Users", tombol **New user** / **Create user** / **Save user**,
      header tabel **User**, empty state "No users…", statistik dashboard & quick action "New user",
      panduan bagian 09 "Users — Kelola Akun Pengguna"; FAQ & teks panduan memakai Users.
- [x] Grep label `Admins`/`New admin`/`Create admin` di `sigma-talenta-web/src` kosong.
- [x] `professional-web`: sidebar/topbar/heading/metadata/tombol/tabel/empty state/dashboard tile/
      panduan JSON + PDF/README + `docs/prompt-manpower-hospitality.md` memakai **Users**;
      rute `/admin/admins`, `/admin/admins/new`, `/admin/admins/[id]` tetap sama dan berfungsi.

### Users page parity
- [x] Aksi tabel Users berupa ikon 32px rounded-full: `Pencil` (Edit user), `KeyRound`
      (Reset link), `UserX`/`UserCheck` (Deactivate/Activate) — semuanya `aria-label` + `title` +
      Tooltip hover/focus. Baris akun sendiri: tombol status disabled dengan tooltip
      "You cannot change your own status".
- [x] Dialog Deactivate/Activate + error state; `changeUserStatus` → `PATCH /api/admin/users/:id`
      `{status}`; banner `?saved=status`; guard self + `LAST_SUPER_ADMIN` di BE.
- [x] `ResetLinkButton` mendukung `iconOnly` (halaman Edit user tetap memakai tombol Reset link
      berlabel); token reset tampil sekali di dialog, 24 jam, link baru membatalkan link lama.
- [x] Form New user: kontrol password dengan checklist live 5 syarat, `Generate` menghasilkan
      16 karakter yang dijamin memenuhi semua kategori, tombol Create user disabled sampai kuat;
      `actions/users.ts` memakai zod `.refine(isStrongPassword)`; BE menolak password lemah
      (`400 VALIDATION_ERROR`) dan menerima password kuat.
- [x] `Pagination` 10/halaman via `SimplePagination`; tabel desktop muat tanpa overflow
      (scrollWidth == clientWidth 1118px pada 1440; mobile 390 hanya scroll internal container).

### Theme switch
- [x] `(admin)/layout.tsx` membungkus `.admin-theme` dengan `ThemeProvider` (`sigma-theme`,
      default light, class `dark` di `<html>`).
- [x] Token `.admin-theme` (terang) & `.dark .admin-theme` (gelap) di `globals.css`, palet grup
      pine/emerald, sidebar tetap gelap; `@custom-variant dark` mencakup `.dark .admin-theme *`;
      canvas `html:has(.admin-theme)` dan tekstur titik login ikut tema.
- [x] `ThemeToggle` di topbar protected, `/admin/login`, dan `/admin/reset-password/[token]`;
      reset page memakai `emblem-dark.svg` saat gelap.
- [x] Klik toggle: `html.dark` aktif, `localStorage.sigma-theme = "dark"`; reload tetap gelap;
      kembali ke light memulihkan `#fbfaf7` / card `#fff` / primary `#0f6b52`.
- [x] Kontras dark dashboard: H1 16.11:1, deskripsi 8.41:1, tile 14.62:1, muted 9.49:1,
      heading kartu 14.62:1; halaman diuji dark: dashboard, Articles/New (termasuk konten Tiptap),
      Users, Panduan, Activity, Login, Reset Password; komponen emerald/amber/sky diberi varian dark.

### Shell parity
- [x] Sidebar: chip logo putih (horizontal grup → emblem saat collapsed) + pill Admin; Dashboard
      tanpa label grup lalu grup Portal/Inbox/Library/Administration/Bantuan; item 36px, bar aktif,
      tooltip collapsed, rail; footer kartu user tanpa email + Sign out `h-8 rounded-lg`; item
      Change password dihapus dari sidebar.
- [x] Lebar expanded 256px / collapsed 48px; cookie `sidebar_state` ditulis & dibaca server
      (`SidebarProvider defaultOpen`), state bertahan setelah reload; toggle kembali ke expanded.
- [x] Header admin berkelas `no-print`; `ForcePasswordChange` + redirect login pertama bekerja.
- [x] UserMenu urut: Account & password (`/admin/account`), Panduan (`/admin/panduan`),
      View site (`/en`), Sign out; subline tidak duplikat "Super Admin / Super Admin".
- [x] `/admin/account`: kartu profil ringkas (avatar, nama, email, role, brand/All brands, last
      sign-in) + form ganti password dengan checklist live & ikon mata.
- [x] Rute lama `/admin/account/password?first=1` redirect ke `/admin/account?first=1`
      (mempertahankan `?first`/`?saved`); login → `/admin/account?first=1`; ganti password →
      `/admin/account?saved=1`; panduan memakai path `/admin/account`.
- [x] QA user `mustChangePassword`: login → `?first=1` + alert; buka `/admin` → redirect
      `/admin/account?force=1` + alert force; setelah ganti password → `?saved=1` + bisa akses `/admin`.
- [x] Mobile 390: halaman Account & Users tanpa overflow horizontal (`docW == winW`).

### Panduan + PDF
- [x] `src/content/admin-guide.json` + wrapper `src/content/admin-guide.ts` (skema sama dengan
      Professional: `updated`, `title`, `intro`, `sections`; field `shortTitle`, `badge`, `flows`,
      `impact`), 11 bagian; `flows` di 9 bagian, tabel `impact` di 8 bagian, semua berdasarkan kode
      (bukan karangan).
- [x] `/admin/panduan`: hero dari JSON, tombol **Download PDF**, TOC `shortTitle` (09 Users),
      flows chip, tabel "Aksi / perubahan | Dampak & akibat", callout, FAQ; wrapper `.panduan-print`
      + `.no-print` pada tombol/TOC/footer note; halaman menyebut Users & mode terang/gelap.
- [x] `scripts/generate-admin-guide-pdf.mjs` (npm `pdf:guide`) → `public/docs/panduan-admin-sigma-talenta.pdf`.
      `curl -I` → `200 OK`, `Content-Type: application/pdf`, `Content-Length: 360292`.
      `pdfinfo` → 14 halaman, A4 (594.96 × 841.92 pts), 351.8 KB. `pdftotext` memuat seluruh bagian,
      flow, impact, FAQ (termasuk FAQ terakhir di halaman 14); contact sheet 14 halaman + cek cover/
      interior: cover pine/emerald + emblem grup, margin konsisten, tanpa halaman kosong/broken.
- [x] Print CSS `@media print`: emulasi 794×1123 → sidebar/topbar/aside TOC/mobile TOC/tombol hero/
      footer note `display:none`, `main padding: 0px`, body putih, overflow 0 (`docW 779 <= 794`);
      saat dark mode + print token dipaksa terang (`--background #fff`, teks `#14201c`).

### Kualitas & follow-up
- [x] Group: `npm run build` sukses, `tsc` 0 error, `lint` 0 warning.
- [x] BE: `npm run typecheck`, `npm test` hijau (13 file / 74 tes, termasuk penolakan password
      lemah di change-password/create/reset & status user); BE tidak diubah pada batch parity.
- [x] `professional-web`: `tsc` 0 error, `lint` 0 error (1 warning pre-existing
      `no-head-element` di `root-shell.tsx`), `npm run build` sukses; PDF professional
      ter-regenerate → 12 halaman A4, 292.9 KB; `pdftotext` memuat "Users — Kelola akun pengguna"
      dan tidak ada label "Admins".
- [x] QA user/temporary token/audit sudah dihapus; server QA dimatikan; tidak ada secret/token di
      kode, dokumen, atau laporan. Belum ada commit di kedua repo.

## Catatan

- `sigma-talenta-web` belum memiliki README; dokumentasi operasional ada di `docs/ADMIN-CONSOLE.md`
  dan dokumen QA ini.
- Repo `professional-web` sudah memiliki perubahan kerja lain sebelum follow-up ini; follow-up
  hanya menyentuh label Users, guide JSON/PDF, README, dan `docs/prompt-manpower-hospitality.md`.
- Rute group yang tetap: `/admin/users`, `/admin/reset-password/[token]`, `/admin/account/password?first=1`
  (redirect), `/admin/panduan`, `/admin/chapters`, `/admin/team`, `/admin/clients`, `/admin/leads`,
  `/admin/media`, `/admin/activity`, `/admin/articles`.
