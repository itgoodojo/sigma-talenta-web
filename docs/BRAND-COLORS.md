# Warna & File Logo — Ringkas

Aturan: **biru TSN selalu sama** (`#002881`, panduan TSN Asia). Yang beda cuma warna aksen divisi
(globe + teks kecil). Logo induk pakai hijau emerald, bukan warna divisi.

## Struktur file

```
public/brand/
  professional/      manpower/      hospitality/      talenta-group/
    horizontal.svg        stacked.svg        emblem.svg
    horizontal-dark.svg   stacked-dark.svg   emblem-dark.svg
```

Nama di dalam tiap folder sama persis, jadi tinggal ganti nama foldernya.

| Nama | Isi | Ukuran (viewBox) | Dipakai untuk |
| --- | --- | --- | --- |
| `horizontal.svg` | emblem di kiri + teks di kanan | 1100 × 404 | logo induk navbar (h-10/h-12) & footer (h-12/h-14) + kartu divisi, dropdown, menu mobile |
| `stacked.svg` | emblem di atas + teks di bawah (vertikal) | 1090 × 862 | cadangan; tidak dipakai di web karena teksnya terlalu kecil di header |
| `emblem.svg` | emblem saja, tanpa teks | 344 × 247 | favicon, app icon, emblem OG |
| `*-dark.svg` | versi untuk latar gelap | sama | dark mode |

Folder `talenta-group` = logo induk (teks "SIGMA TALENTA GROUP").
`logo-512.png` tetap di root (dipakai JSON-LD Organization, tile ikon lama).

## Warna — latar terang

| Logo | Biru (heart + SIGMA) | Aksen (globe + teks kecil) |
| --- | --- | --- |
| Professional | `#002881` | `#BF8A1E` (emas) |
| Manpower | `#002881` | `#DA0000` (merah TSN) |
| Hospitality | `#002881` | `#0B7A8C` (teal) |
| Talenta Group (induk) | `#002881` | `#0F6B52` (emerald) |

## Warna — latar gelap (`*-dark.svg`)

| Logo | Biru | Aksen |
| --- | --- | --- |
| Professional | `#7A93F2` | `#F0C87E` |
| Manpower | `#7A93F2` | `#FF7A70` |
| Hospitality | `#7A93F2` | `#6BD6E8` |
| Talenta Group (induk) | `#7A93F2` | `#58C79E` |

## Warna dasar lain

| Keperluan | Hex |
| --- | --- |
| Chip logo | `#FFFFFF` |
| Latar gelap web | `#0A1512` |
| Kartu gelap web | `#10201B` |
| Biru pengganti di latar gelap | `#7A93F2` |
| Merah pengganti di latar gelap | `#FF7A70` |

## Catatan

- Semua SVG transparan, teks sudah jadi path (tidak butuh font).
- Di dalam artefak Illustrator masih ada beberapa path `#CC0000` yang tertutup/ter-clip dan tidak
  terlihat — tidak perlu diubah.
- Wordmark web (`wordmark.tsx`) memakai artwork horizontal `talenta-group/horizontal.svg` / `horizontal-dark.svg`
  (navbar, footer, 404); sidebar admin memakai `emblem-dark.svg`.
- Favicon (`src/app/icon.svg`), `apple-icon.png`, `logo-512.png`: tile `#F4F8F6` + emblem baru.
  Emblem di `/og`: `emblem-dark.svg` (#7A93F2 + #58C79E).
- `ParentMark` / `GroupMark` inline di `wordmark.tsx` sudah tidak dipakai (legacy).
- Slogan perusahaan: **Total Business Support Services** (konstanta `BRAND_SLOGAN` di
  `src/lib/brand.ts`) — dipakai di hero beranda, footer, hero halaman about/contact/brand, subtitle
  default `/og`, schema `Organization.slogan`, dan `meta.title` + awalan `meta.description`.
- Istilah di UI: **brand**, bukan "divisi/division". Nama brand: Sigma Professional, Sigma Manpower,
  Sigma Hospitality (bukan "Sigma Talenta Professional").
- Kartu di dropdown navbar, menu mobile, dan kartu brand homepage memakai `emblem.svg` /
  `emblem-dark.svg` sebagai watermark (logo tunggal di latar belakang kartu, opacity ~0.10–0.20,
  naik saat hover); tanpa eyebrow "SIGMA TALENTA GROUP" di kartu. Hero halaman brand tetap memakai
  lockup `horizontal.svg` di plate biru.
- Wordmark vertikal `stacked.svg` / `stacked-dark.svg` dipakai di panel login admin.
- Token web `--group-blue`: `#002881` (terang) / `#7A93F2` (gelap) → kelas Tailwind `group-blue`.
  Dipakai untuk border card, plate logo (gradient putih → `#EAF0FD`), label "SIGMA TALENTA GROUP",
  link "Open division"/"Compare all three", dan ring trigger nav.
