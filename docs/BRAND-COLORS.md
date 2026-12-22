# Warna Logo — Ringkas

Aturan: **heart selalu biru yang sama**. Yang beda cuma warna **globe**.

## 1. Logo divisi — dipakai di chip putih (default web)

| Logo | Heart + titik + teks | Globe |
| --- | --- | --- |
| Professional | `#1E4FA8` (biru) | `#BF8A1E` (emas) |
| Manpower | `#1E4FA8` (biru) | `#B8502C` (terracotta) |
| Hospitality | `#1E4FA8` (biru) | `#0B7A8C` (teal) |

## 2. Logo divisi — kalau di latar gelap (dark mode)

| Logo | Heart | Globe |
| --- | --- | --- |
| Professional | `#7DA2FF` | `#F0C87E` |
| Manpower | `#7DA2FF` | `#FF9A7C` |
| Hospitality | `#7DA2FF` | `#6BD6E8` |

Di web sekarang logo divisi selalu berada di chip putih, jadi cukup pakai tabel 1.

## 3. Logo induk (Sigma Talenta)

| Bagian | Terang | Gelap (dark mode) |
| --- | --- | --- |
| Heart + titik | `#1E4FA8` | `#7DA2FF` |
| Globe | `#0F6B52` (emerald) | `#58C79E` (mint) |
| Teks SIGMA | `#12332C` (pine) | `#E9F2ED` |
| Teks TALENTA | `#0F6B52` (emerald) | `#93DDC0` (mint) |

- OG image (latar gelap): heart `#7DA2FF`, globe `#9FD8C0`, SIGMA `#FFFFFF`, TALENTA `#9FD8C0`
- Favicon / ikon: tile `#F4F8F6`, heart `#1E4FA8`, globe `#0F6B52`

## 4. Warna dasar lain

| Keperluan | Hex |
| --- | --- |
| Chip logo | `#FFFFFF` |
| Latar gelap web | `#0A1512` |
| Kartu gelap web | `#10201B` |

## 5. File yang diedit

Wajib (4 logo):

| File | Yang diganti |
| --- | --- |
| `public/brand/professional.svg` | semua `#12332c` → `#1E4FA8`; globe `#bf8a1e` tetap |
| `public/brand/manpower.svg` | semua `#12332c` → `#1E4FA8`; globe `#b8502c` tetap |
| `public/brand/hospitality.svg` | semua `#12332c` → `#1E4FA8`; globe `#0b7a8c` tetap |
| `public/brand/sigma-talenta.svg` | heart + titik `#12332c` → `#1E4FA8`; teks SIGMA tetap `#12332c`; globe & TALENTA tetap `#0f6b52` |

Ikut kalau mau semuanya konsisten:

| File | Yang diganti |
| --- | --- |
| `src/app/icon.svg` | tile `#12332c` → `#f4f8f6`; heart/titik `#f4faf6` → `#1e4fa8`; globe `#9fd8c0` → `#0f6b52` |
| `src/app/apple-icon.png`, `public/brand/logo-512.png` | render ulang dari tile baru |
| `src/app/og/route.tsx` | emblem base64 → versi heart `#7DA2FF` + globe `#9FD8C0` |
| `src/components/layout/wordmark.tsx` | 2x `fill="currentColor"` di ParentMark → `fill="var(--logo-heart)"` |
| `src/app/globals.css` | tambah `--logo-heart: #1E4FA8;` (terang) & `--logo-heart: #7DA2FF;` (dark); sidebar admin tambah `[--logo-heart:#9DBBFF]` |
