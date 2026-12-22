# Palet warna logo — heart biru, globe per divisi

## 1. Aturan utama

- **Heart** (cap/sayap atas) + **titik bawah** selalu **biru** yang sama di semua logo (induk dan 3 divisi).
- **Globe** (lingkaran + garis meridian/lintang) memakai warna aksen divisi.
- Teks pada logo divisi (`SIGMA` + baris `… SERVICES`) memakai biru yang sama dengan heart, di atas latar chip putih.
- Logo induk mempertahankan tipografi situs: `SIGMA` pine, `TALENTA` emerald; heart + titik biru, globe emerald.

## 2. Warna final (hex)

| Elemen | Nama | Hex | Catatan |
| --- | --- | --- | --- |
| Heart + titik bawah + teks `SIGMA`/descriptor di logo divisi | Sigma Blue | `#1E4FA8` | Biru utama, sama untuk semua logo; kontras di putih 7.67:1, di paper `#F7F5EF` 7.03:1 (lolos AA) |
| Heart + titik bawah versi gelap (tema dark / latar gelap, mis. OG) | Sigma Blue Light | `#7DA2FF` | Hanya untuk latar gelap; kontras di `#0A1512` 7.52:1 |
| Globe — Professional | Gold | `#BF8A1E` | Kontras grafis di putih 3.06:1 (lolos non-teks) |
| Globe — Manpower | Terracotta | `#B8502C` | Kontras di putih 4.97:1 |
| Globe — Hospitality | Teal | `#0B7A8C` | Kontras di putih 5.03:1 |
| Logo induk: globe, `TALENTA` | Emerald | `#0F6B52` | Kontras di putih 6.47:1 |
| Logo induk: teks `SIGMA` | Pine Ink | `#12332C` | Kontras di putih 13.68:1 |
| Chip logo di web | Putih | `#FFFFFF` | Latar chip (SVG tetap transparan) |
| Tile ikon/favicon | Off-white | `#F4F8F6` | Latar tile bulat; heart biru di dalamnya |

Biru gelap tema gelap untuk web: heart `#7DA2FF`, globe induk `#58C79E` (mint), override sidebar admin `[--logo-heart:#9DBBFF]` + `--logo-globe: var(--brand-light)`.

## 3. Berapa logo / file yang perlu diedit

Logo inti (SVG):

1. `public/brand/professional.svg`
2. `public/brand/manpower.svg`
3. `public/brand/hospitality.svg`
4. `public/brand/sigma-talenta.svg`

Turunan (agar ikon & OG ikut benar):

5. `src/app/icon.svg` (favicon)
6. `src/app/apple-icon.png` dan `public/brand/logo-512.png` (render ulang dari tile baru)
7. Emblem PNG untuk OG image → tanam ulang base64 di `src/app/og/route.tsx`

Mark inline di website (mark induk):

8. `src/components/layout/wordmark.tsx`
9. `src/app/globals.css` (tambah token `--logo-heart`)

Jadi: **4 file logo SVG** untuk logo itu sendiri; total **9 file/area** kalau semua turunan (ikon, OG, header web) mau ikut konsisten.

## 4. Instruksi edit per file

### 4.1 Logo divisi — `professional.svg`, `manpower.svg`, `hospitality.svg`

Di ketiga file ini semua bagian base (dua polygon heart, polygon titik bawah, path `SIGMA`, path descriptor) memakai `fill="#12332c"`.

Ganti **semua** `#12332c` menjadi `#1E4FA8`. Globe tidak diubah:

- `professional.svg`: globe = `#bf8a1e` (biarkan)
- `manpower.svg`: globe = `#b8502c` (biarkan)
- `hospitality.svg`: globe = `#0b7a8c` (biarkan)

Hasil: heart + titik + teks biru `#1E4FA8`, globe beda per divisi. Latar tetap transparan.

### 4.2 Logo induk — `sigma-talenta.svg`

Jangan ganti semua `#12332c`. Yang diganti hanya di dalam grup emblem:

- `<g fill="#12332c">` (dua polygon heart) → `<g fill="#1E4FA8">`
- `<polygon points="46,100 74,100 60,116" fill="#12332c" .../>` (titik bawah) → `fill="#1E4FA8"`

Biarkan tetap:

- path `SIGMA` → `fill="#12332c"` (pine)
- path `TALENTA` → `fill="#0f6b52"` (emerald)
- circle ring + grid globe → `#0f6b52` (emerald)

(Elemen emblem ada di dalam `<g transform="translate(4 4) scale(...)">`; path teks ada di luar grup itu.)

### 4.3 Ikon / favicon

- `src/app/icon.svg`: ubah tile dari `fill="#12332c"` menjadi `fill="#f4f8f6"`; di dalam emblem, heart + titik `#f4faf6` → `#1e4fa8`; globe `#9fd8c0` → `#0f6b52`. (Bisa juga tambah `stroke="#dbe6e2"` tipis di tile bila ingin batas jelas di tab putih.)
- Render ulang `src/app/apple-icon.png` (180×180) dan `public/brand/logo-512.png` (512×512) dari tile baru.

### 4.4 Emblem OG (latar gelap)

OG image berlatar hijau gelap (`#0b1f1a → #12332c`), jadi heart biru tua tidak akan terbaca. Pakai varian biru terang:

- heart + titik: `#7DA2FF`
- globe: `#9FD8C0`
- wordmark: `SIGMA` `#FFFFFF`, `TALENTA` `#9FD8C0`

Emblem ini ditanam sebagai PNG base64 di `src/app/og/route.tsx` (konstanta `OG_EMBLEM`); perlu PNG baru 240×240 transparan lalu ganti string base64-nya. (Alternatif: ubah latar OG jadi paper `#F7F5EF` supaya bisa memakai biru `#1E4FA8` + emerald `#0F6B52`.)

### 4.5 Header/footer web — `wordmark.tsx` + `globals.css`

Di `src/components/layout/wordmark.tsx`, pada `ParentMark`:

- ganti `fill="currentColor"` (grup polygon heart) dan `fill="currentColor"` (polygon titik bawah) menjadi `fill="var(--logo-heart)"`

Di `src/app/globals.css`:

- di `:root` (blok terang): tambah `--logo-heart: #1E4FA8;` (biarkan `--logo-globe: #0f6b52;`)
- di `html.dark .site-theme`: tambah `--logo-heart: #7DA2FF;` (biarkan `--logo-globe: #58c79e;`)
- di `src/components/admin/app-sidebar.tsx`: class `[--logo-globe:var(--brand-light)]` tambah `[--logo-heart:#9DBBFF]`

Catatan: teks wordmark situs tetap `SIGMA` pine `#12332C` + `TALENTA` emerald `#0F6B52` (tidak ikut biru), supaya header tetap menyatu dengan palet hijau situs.

## 5. Ringkasan tabel cepat

| File | Heart/titik | Teks | Globe |
| --- | --- | --- | --- |
| professional.svg | `#1E4FA8` | `#1E4FA8` | `#BF8A1E` |
| manpower.svg | `#1E4FA8` | `#1E4FA8` | `#B8502C` |
| hospitality.svg | `#1E4FA8` | `#1E4FA8` | `#0B7A8C` |
| sigma-talenta.svg | `#1E4FA8` | SIGMA `#12332C`, TALENTA `#0F6B52` | `#0F6B52` |
| icon.svg / apple-icon / logo-512 | `#1E4FA8` (di tile `#F4F8F6`) | – | `#0F6B52` |
| OG emblem (latar gelap) | `#7DA2FF` | SIGMA `#FFFFFF`, TALENTA `#9FD8C0` | `#9FD8C0` |

## 6. Nilai kontras (hasil hitung)

- `#1E4FA8` di putih 7.67:1, di paper `#F7F5EF` 7.03:1 (AA teks normal).
- `#7DA2FF` di latar gelap `#0A1512` 7.52:1, di kartu `#10201B` 6.82:1.
- Globe: gold 3.06:1, terracotta 4.97:1, teal 5.03:1, emerald 6.47:1 (di putih).
- `#12332C` di putih 13.68:1.
