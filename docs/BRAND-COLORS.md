# Warna Logo — Ringkas

Aturan: **heart selalu biru yang sama** (#002881, sesuai panduan TSN Asia). Yang beda cuma warna **globe**.

## 1. Logo divisi — dipakai di chip putih (default web)

| Logo | Heart + titik + teks | Globe |
| --- | --- | --- |
| Professional | `#002881` (biru) | `#BF8A1E` (emas) |
| Manpower | `#002881` (biru) | `#DA0000` (merah, RGB 218, 0, 0) |
| Hospitality | `#002881` (biru) | `#0B7A8C` (teal) |

## 2. Logo divisi — kalau di latar gelap (dark mode)

| Logo | Heart | Globe |
| --- | --- | --- |
| Professional | `#7A93F2` | `#F0C87E` |
| Manpower | `#7A93F2` | `#FF7A70` |
| Hospitality | `#7A93F2` | `#6BD6E8` |

Di web sekarang logo divisi selalu berada di chip putih, jadi cukup pakai tabel 1.

## 3. Logo induk (Sigma Talenta)

| Bagian | Terang | Gelap (dark mode) |
| --- | --- | --- |
| Heart + titik | `#002881` | `#7A93F2` |
| Globe | `#0F6B52` (emerald) | `#58C79E` (mint) |
| Teks SIGMA | `#12332C` (pine) | `#E9F2ED` |
| Teks TALENTA | `#0F6B52` (emerald) | `#93DDC0` (mint) |

- OG image (latar gelap): heart `#7A93F2`, globe `#9FD8C0`, SIGMA `#FFFFFF`, TALENTA `#9FD8C0`
- Favicon / ikon: tile `#F4F8F6`, heart `#002881`, globe `#0F6B52`

## 4. Warna dasar lain

| Keperluan | Hex |
| --- | --- |
| Chip logo | `#FFFFFF` |
| Latar gelap web | `#0A1512` |
| Kartu gelap web | `#10201B` |
| Biru pengganti di latar gelap | `#7A93F2` |
| Merah pengganti di latar gelap | `#FF7A70` |

## 5. File yang diedit

Wajib (4 logo):

| File | Yang diganti |
| --- | --- |
| `public/brand/professional.svg` | semua `#12332c` → `#002881`; globe `#bf8a1e` tetap |
| `public/brand/manpower.svg` | semua `#12332c` → `#002881`; globe `#b8502c` → `#da0000` |
| `public/brand/hospitality.svg` | semua `#12332c` → `#002881`; globe `#0b7a8c` tetap |
| `public/brand/sigma-talenta.svg` | heart + titik `#12332c` → `#002881`; teks SIGMA tetap `#12332c`; globe & TALENTA tetap `#0f6b52` |

Ikut kalau mau semuanya konsisten:

| File | Yang diganti |
| --- | --- |
| `src/app/icon.svg` | tile `#12332c` → `#f4f8f6`; heart/titik `#f4faf6` → `#002881`; globe `#9fd8c0` → `#0f6b52` |
| `src/app/apple-icon.png`, `public/brand/logo-512.png` | render ulang dari tile baru |
| `src/app/og/route.tsx` | emblem base64 → versi heart `#7A93F2` + globe `#9FD8C0` |
| `src/components/layout/wordmark.tsx` | 2x `fill="currentColor"` di ParentMark → `fill="var(--logo-heart)"` |
| `src/app/globals.css` | tambah `--logo-heart: #002881;` (terang) & `--logo-heart: #7A93F2;` (dark); sidebar admin tambah `[--logo-heart:#9DB1FF]` |
| Token web Manpower (opsional, kalau ikut merah) | `--ch-manpower: #DA0000;` (terang) dan `#FF7A70` (dark) |
