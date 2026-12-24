# Draft Konten Chapter / Brand — Selaras dengan Layanan Baru

Dokumen ini berisi draft **Tagline, Summary, dan Highlights** untuk tiga brand di portal Sigma Talenta Group, disesuaikan dengan daftar layanan resmi yang sekarang di-hard-code di portal grup.

Cara pakai:
1. Buka admin console → **Portal → Brands** (`/admin/chapters`), lalu klik **Edit** pada brand yang dituju.
2. Salin nilai **Tagline**, **Summary**, dan **Highlights** dari bagian brand di bawah.
   - Field **Highlights** di form diisi satu baris per highlight (tekan Enter untuk baris baru).
3. Jangan ubah **Slug**, **Product code**, **Accent**, atau **Subdomain URL** kecuali memang disengaja.
4. Klik **Save**. Halaman publik brand (`/en/<slug>` dan `/id/<slug>`) akan di-refresh otomatis.

Konten ditulis dalam bahasa Inggris karena kolom chapter di CMS hanya satu bahasa (tampil sama di `/en` dan `/id`).

---

## 1) Sigma Professional — `professional`

Halaman admin: `/admin/chapters` → **Sigma Talenta Professional**

### Tagline
```
Back office managed end to end.
```

### Summary
```
Tax, bookkeeping, accounting, payroll, financial management, and corporate compliance handled by one accountable team — so your records stay accurate and your obligations stay on time.
```

### Highlights (satu per baris)
```
Tax & bookkeeping services
Accounting & payroll outsourcing
Finance management & corporate compliance
```

<details>
<summary>Nilai lama (untuk perbandingan)</summary>

- Tagline: Back office managed end to end.
- Summary: Tax, accounting, bookkeeping, financial management, and payroll handled by one accountable team — so your records stay accurate and your obligations stay on time.
- Highlights:
  - Monthly tax & compliance
  - Accounting & bookkeeping
  - Financial management & payroll

</details>

---

## 2) Sigma Manpower — `manpower`

Halaman admin: `/admin/chapters` → **Sigma Talenta Manpower**

### Tagline
```
A workforce that is managed, not just supplied.
```

### Summary
```
Project and seasonal manpower outsourcing, recruitment process outsourcing, employer of record, and business process outsourcing — with contracts, industrial relations, and compliance handled by one team.
```

### Highlights (satu per baris)
```
Project & seasonal manpower outsourcing
Recruitment process outsourcing (RPO)
Employer of record (EOR) & business process outsourcing (BPO)
```

<details>
<summary>Nilai lama (untuk perbandingan)</summary>

- Tagline: A workforce that is managed, not just supplied.
- Summary: Payroll outsourcing, HR operations, manpower outsourcing, employer of record, and technical services — with contracts, industrial relations, and compliance handled by one team.
- Highlights:
  - Payroll & HR operations outsourcing
  - Manpower outsourcing & employer of record
  - Engineering technical, housekeeping, security, cleaning

</details>

---

## 3) Sigma Hospitality — `hospitality`

Halaman admin: `/admin/chapters` → **Sigma Talenta Hospitality**

### Tagline
```
The right people at every point of service.
```

### Summary
```
Cleaning, security, front office, housekeeping, drivers, food & beverage, guest attendants, and daily workers — trained and supervised teams for hotels, restaurants, and facility operators.
```

### Highlights (satu per baris)
```
Cleaning, security & housekeeping
Front office, guest attendants & drivers
Food & beverage service & daily workers
```

<details>
<summary>Nilai lama (untuk perbandingan)</summary>

- Tagline: The right people at every point of service.
- Summary: Sourcing, training, and managing hospitality teams for hotels, restaurants, and facility operators — from housekeeping to guest-facing service.
- Highlights:
  - Hotel & F&B staffing
  - Housekeeping & guest services
  - Training & supervision

</details>

---

## Referensi daftar layanan resmi (sudah hard-coded di portal grup)

### Professional (5)
1. Tax & Bookkeeping Services
2. Accounting Process Outsourcing
3. Payroll Services Outsourcing
4. Finance Management Services
5. Corporate Compliance & License Services

### Manpower (4)
1. Project / Seasonal Manpower Outsourcing
2. Recruitment Process Outsourcing (RPO)
3. Employer of Record (EOR)
4. Business Process Outsourcing (BPO)

### Hospitality (8)
1. Cleaning Services
2. Security Services
3. Front Office Services Outsourcing
4. Housekeeping Services
5. Driver Services
6. Food & Beverages
7. Guest Attendant Services
8. Daily Worker

---

## Catatan

- Dokumen ini hanya draft konten untuk diedit manual lewat admin; tidak ada perubahan data yang dilakukan otomatis.
- `src/lib/chapters.ts` masih menyimpan `CHAPTER_FALLBACK` (summary & highlights cadangan) yang hanya dipakai bila API chapter gagal. Isinya bisa disamakan juga nanti kalau draft di atas sudah dipakai di CMS.
- `CHAPTER_SERVICES` di `src/lib/chapters.ts` adalah daftar layanan hard-coded untuk portal grup dan tidak terpengaruh oleh perubahan konten chapter di admin.
