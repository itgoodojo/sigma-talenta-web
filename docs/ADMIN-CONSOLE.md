# Admin Console Sigma Talenta Group — Panduan Singkat & Operasional

Dokumen ini menjelaskan fitur admin console pusat (`sigma-talenta-web`, `/admin`) dan cara
mengelola panduan beserta PDF-nya.

## Modul

| Modul | Rute | Catatan |
|---|---|---|
| Dashboard | `/admin` | KPI artikel/klien/lead/media, artikel & lead terbaru, aksi cepat, kartu Panduan Admin |
| Articles | `/admin/articles` | Tiptap rich text, dwibahasa EN/ID (fallback per field), cover, Draft/Published/Archived; SEO EN/ID (meta title/description + OG image), jadwal publish WIB (Published + waktu depan = Scheduled, tersembunyi dari publik), Preview draft via token `/en/blog/preview/<token>` (noindex); Revision history (20 snapshot terakhir per artikel, restore dengan konfirmasi + snapshot pre-restore, cascade delete); workflow review per role: Author submit/withdraw, Editor/Admin approve&publish atau request changes (catatan wajib), badge review + filter `reviewStatus` |
| Brands | `/admin/chapters` | Konten chapter per brand (tagline, summary, highlights, accent, urutan). Daftar layanan portal grup di-hard-code di `CHAPTER_SERVICES` |
| Clients | `/admin/clients` | Logo klien per brand; fallback 18 logo legacy bila belum ada klien ACTIVE |
| Site Settings | `/admin/settings` | Kontak publik (email, telepon), alamat EN/ID, social links (maks 10) untuk MAIN via X-Product / produk sendiri; fallback ke konstanta lama; dipakai Contact, footer, About/Home/brand, dan Organization JSON-LD; audit `UPDATE SiteSetting` |
| Team | `/admin/team` | Khusus SUPER_ADMIN; Our team di About; fallback 3 anggota legacy |
| Leads | `/admin/leads` | CRM-lite: kotak masuk form kontak + status pipeline (NEW/CONTACTED/QUALIFIED/PROPOSAL/CLOSED/LOST/SPAM), owner, priority, tags, follow-up date, timeline aktivitas (note/call/email/WhatsApp/task), catatan, filter tanggal/type/brand/owner/priority, export CSV, badge jumlah NEW di sidebar; Board Kanban 6 kolom + drag/drop/dropdown status dan halaman Overdue (`/admin/leads/board`, `?view=overdue`); kartu ringkasan pipeline di Dashboard |
| Lead types | `/admin/lead-types` | Form builder: CRUD varian formulir kontak + editor fieldSchema (key, label, type, required, maxLength, minItems, options) dengan preview; scope brand + Global read-only untuk PRODUCT_ADMIN; proteksi hapus saat dipakai; daftar dipakai `/en|/id/contact` lewat `GET /public/lead-types` dengan fallback GENERAL_CONTACT |
| Media | `/admin/media` | Upload ke Cloudflare R2 (produksi) / `/uploads` (lokal), maks 10 MB; search nama file/alt/folder, filter folder, Edit details (alt text, folder, tags), Copy URL publik absolut, `GET /admin/media/folders`, audit UPDATE Media |
| Activity | `/admin/activity` | Audit log; SUPER_ADMIN melihat semua brand + filter Product, PRODUCT_ADMIN ter-scope brandnya |
| Users | `/admin/users` | Khusus SUPER_ADMIN. Role: SUPER_ADMIN, PRODUCT_ADMIN, EDITOR, AUTHOR (EDITOR/AUTHOR wajib brand); UI "Users"; aksi ikon (Edit, Reset link, Deactivate/Activate) + tooltip; pagination 10/halaman; password awal wajib kuat |
| Account | `/admin/account` | Profil ringkas + ganti password (checklist live, ikon mata). `/admin/account/password` redirect ke sini (mempertahankan `?first=1`/`?saved=1`) |
| Panduan | `/admin/panduan` | Panduan admin hard-coded Bahasa Indonesia + tombol Download PDF |

Peran: `SUPER_ADMIN` melihat semua brand + menu Team/Users; `PRODUCT_ADMIN` (Brand Admin) hanya
data brandnya sendiri.

## Tema terang / gelap

- Tombol matahari/bulan ada di topbar admin (dan di halaman login/reset password).
- Pilihan disimpan di `localStorage` dengan key `sigma-theme`; default terang.
- Token tema ada di `src/app/globals.css` blok `.admin-theme` dan `.dark .admin-theme`
  (palet grup pine/emerald; sidebar tetap gelap di kedua tema).
- `@custom-variant dark` mencakup `.dark .site-theme *` dan `.dark .admin-theme *`.

## Akun & password

- Kebijakan password: minimal 8 karakter, ada huruf kecil, huruf besar, angka, dan satu karakter
  khusus. Form ganti password & reset password menampilkan checklist live + ikon mata; tombol
  simpan nonaktif sampai syarat terpenuhi dan konfirmasi cocok.
- User baru (dibuat SUPER_ADMIN lewat Users) wajib mengganti password saat login pertama:
  diarahkan ke `/admin/account?first=1`; `ForcePasswordChange` memblokir halaman admin lain
  sampai password diganti.
- Reset password: SUPER_ADMIN membuat link di Users → Reset link (sekali pakai, berlaku 24 jam,
  tampil sekali di dialog; membuat link baru membatalkan link sebelumnya). Tidak ada email otomatis.
- Menonaktifkan user (Deactivate) mencabut sesi aktif dan memblokir login; mengaktifkan kembali
  memakai password terakhir. Super Admin aktif terakhir dilindungi sistem.

## Panduan admin & PDF

Sumber tunggal panduan: `src/content/admin-guide.json` (skema: `updated`, `title`, `intro`,
`sections` dengan `id`, `title`, `shortTitle`, `icon`, `path`, `badge`, `summary`, `paragraphs`,
`bullets`, `steps`, `flows`, `impact`, `callouts`, `faqs`). Wrapper tipe ada di
`src/content/admin-guide.ts`.

Halaman `/admin/panduan` dan file PDF memakai JSON yang sama. Setelah mengedit JSON, regenerasi PDF:

```bash
cd sigma-talenta-web
npm run pdf:guide
# atau: node scripts/generate-admin-guide-pdf.mjs
```

- Output: `public/docs/panduan-admin-sigma-talenta.pdf` (statis, ikut ter-commit/ter-deploy).
- Script memerlukan Chrome/Chromium lokal (set `CHROME_BIN` bila lokasi browser tidak standar).
  PDF hanya perlu digenerate ulang saat panduan berubah; deploy tidak membutuhkan Chrome.
- PDF memakai cover pine `#12332c` + aksen emerald `#0f6b52`/`#58c79e` dan emblem
  `public/brand/talenta-group/emblem-dark.svg`, margin `@page 18mm 17mm 20mm` + halaman cover
  full-bleed (`@page cover { margin: 0 }`), tanpa footer dokumen.
- Tombol **Download PDF** di `/admin/panduan` menunjuk ke `public/docs/panduan-admin-sigma-talenta.pdf`.

### Print CSS

`src/app/globals.css` memiliki blok `@media print` yang menyembunyikan sidebar/topbar (`[data-slot="sidebar*"]`),
semua elemen `.no-print` (tombol hero, TOC mobile & desktop, footer note), memaksa token terang,
menghapus padding `main`, dan mencegah tabel/kartu terpotong. Halaman panduan memakai wrapper
`.panduan-print`.

## Catatan lingkungan QA

- Port `3001` kadang dipakai dev server repo lain (`professional-web`). Untuk QA lokal, jalankan
  `npm run build && npm run start -- -p 3002` (atau port bebas lain) untuk `sigma-talenta-web`.
- Panduan dan PDF pernah diverifikasi lewat `pdftotext` (isi lengkap), `pdftoppm` (visual), dan
  `pdfinfo` (A4).
