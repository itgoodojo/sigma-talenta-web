export type GuideIcon =
  | "dashboard"
  | "articles"
  | "brands"
  | "clients"
  | "team"
  | "leads"
  | "media"
  | "activity"
  | "admins"
  | "password"
  | "faq";

export type GuideTone = "tip" | "important" | "warning";

export interface GuideCallout {
  tone: GuideTone;
  title: string;
  text: string;
}

export interface GuideStep {
  title: string;
  text: string;
}

export interface GuideBullet {
  label: string;
  text: string;
}

export interface GuideFaq {
  q: string;
  a: string;
}

export interface GuideSection {
  id: string;
  title: string;
  icon: GuideIcon;
  path?: string;
  badge?: string;
  summary: string;
  paragraphs?: string[];
  bullets?: GuideBullet[];
  steps?: GuideStep[];
  callouts?: GuideCallout[];
  faqs?: GuideFaq[];
}

export const ADMIN_GUIDE_UPDATED = "Desember 2026";

/** Panduan admin — hard-coded, Bahasa Indonesia. */
export const ADMIN_GUIDE_SECTIONS: GuideSection[] = [
  {
    id: "dashboard",
    title: "Dashboard",
    icon: "dashboard",
    path: "/admin",
    summary:
      "Ringkasan kondisi situs dan pintasan ke pekerjaan yang paling sering dilakukan.",
    paragraphs: [
      "Dashboard adalah halaman pertama setelah login. Semua angka di sini mengikuti cakupan akunmu: Super Admin melihat seluruh brand, sedangkan Brand Admin hanya melihat data brand miliknya.",
    ],
    bullets: [
      {
        label: "Kartu statistik",
        text: "jumlah artikel terbit (beserta draf & arsip), klien yang terdaftar, lead baru, dan jumlah/besaran file media.",
      },
      {
        label: "Artikel terbaru",
        text: "artikel yang paling baru dibuat; klik salah satunya untuk langsung membuka editor.",
      },
      {
        label: "Lead terbaru",
        text: "pesan terakhir dari formulir kontak website; klik untuk melihat detail dan mengubah statusnya.",
      },
      {
        label: "Aksi cepat",
        text: "pintasan untuk membuat artikel, menambah klien, upload media, dan membuka panduan ini.",
      },
    ],
    callouts: [
      {
        tone: "tip",
        title: "Banner password awal",
        text: "Kalau akunmu masih memakai password awal dari Super Admin, akan muncul banner kuning di dashboard sampai kamu mengganti password di menu Change password.",
      },
      {
        tone: "important",
        title: "Cakupan data per peran",
        text: "Brand Admin hanya melihat data brandnya sendiri, dan menu khusus Super Admin (Team, Admins) tidak muncul di sidebar.",
      },
    ],
  },
  {
    id: "articles",
    title: "Articles — Artikel & Blog",
    icon: "articles",
    path: "/admin/articles",
    summary:
      "Menulis, menerbitkan, dan mengelola artikel blog di halaman publik /en/blog dan /id/blog.",
    steps: [
      {
        title: "Buka Portal → Articles",
        text: "Daftar artikel menampilkan filter brand (khusus Super Admin), filter status (Draft/Published/Archived), pencarian judul/slug, serta badge bahasa EN·ID (dua bahasa terisi) atau EN (hanya English).",
      },
      {
        title: "Klik New article",
        text: "Isi bagian Publishing: Slug (otomatis dari judul English, bisa diubah manual), Brand (Super Admin memilih brand; Brand Admin terkunci ke brandnya), Cover image (opsional, disarankan 16:9, PNG/JPG/WEBP maksimal 2 MB), dan Status.",
      },
      {
        title: "Tulis konten di tab English",
        text: "Judul English wajib diisi; excerpt dan konten juga. Gunakan toolbar editor untuk heading, bold/italic, list, kutipan, link, garis pemisah, dan gambar.",
      },
      {
        title: "Opsional: isi tab Bahasa Indonesia",
        text: "Isi judul, excerpt, dan konten versi Indonesia. Kalau dibiarkan kosong, pengunjung halaman /id akan melihat versi English (fallback).",
      },
      {
        title: "Klik Create article / Save article",
        text: "Artikel berstatus Published langsung tampil di blog publik; halaman publik di-refresh otomatis setiap kali kamu menyimpan.",
      },
    ],
    bullets: [
      {
        label: "Editor rich text (Tiptap)",
        text: "pilih teks lalu klik Bold/Italic atau pilih Heading 2/3; bullet & numbered list, Quote untuk kutipan, dan ikon garis untuk divider.",
      },
      {
        label: "Upload gambar di dalam konten",
        text: "klik ikon gambar di toolbar, pilih file PNG/JPG/WEBP maksimal 2 MB. Gambar langsung masuk ke Media library (Cloudflare R2 di produksi) dan disisipkan di posisi kursor.",
      },
      {
        label: "Link",
        text: "blok teks, klik ikon link, isi URL (tanpa https pun akan dilengkapi otomatis), lalu Apply link. Kosongkan URL atau klik Remove link untuk melepas link.",
      },
      {
        label: "Status publikasi",
        text: "Draft = tersembunyi; Published = tampil di /en/blog & /id/blog beserta halaman detail; Archived = disembunyikan tetapi disimpan. Publikasi pertama mengisi tanggal terbit otomatis.",
      },
      {
        label: "Satu artikel, dua bahasa",
        text: "Slug yang sama dipakai untuk kedua bahasa: /en/blog/<slug> (English) dan /id/blog/<slug> (Bahasa Indonesia). Tombol bahasa di navbar membuat pengunjung tetap di artikel yang sama.",
      },
      {
        label: "CTA brand di blog publik",
        text: "setiap artikel menampilkan chip brand dan ajakan ke halaman brand (mis. Explore Sigma Professional → /en/professional). Artikel milik Group tampil tanpa CTA brand.",
      },
      {
        label: "Menghapus artikel",
        text: "tombol Delete membuka dialog konfirmasi. Penghapusan permanen dan halaman publik langsung diperbarui.",
      },
    ],
    callouts: [
      {
        tone: "tip",
        title: "Slug unik per brand",
        text: "Jika muncul pesan slug sudah dipakai (409), ganti slug artikel. Slug harus unik dalam satu brand; brand lain boleh memakai slug yang sama.",
      },
      {
        tone: "important",
        title: "Brand tidak bisa diubah setelah dibuat",
        text: "Pilih brand dengan benar saat membuat artikel. Untuk memindahkan artikel ke brand lain, buat artikel baru di brand tujuan lalu pindahkan isinya.",
      },
      {
        tone: "warning",
        title: "Artikel Published tidak muncul di blog?",
        text: "Pastikan Status = Published dan brand sudah benar. Simpan ulang dari admin untuk memicu refresh halaman publik; perubahan di luar admin bisa tampil paling lambat sekitar 60 detik.",
      },
    ],
  },
  {
    id: "brands",
    title: "Brands — Halaman Brand",
    icon: "brands",
    path: "/admin/chapters",
    summary:
      "Mengatur konten brand yang tampil di beranda dan halaman brand (/en/professional, /en/manpower, /en/hospitality).",
    bullets: [
      {
        label: "Daftar brand",
        text: "menampilkan brand specialist (Professional, Manpower, Hospitality) beserta status dan urutannya.",
      },
      {
        label: "Field yang dikelola",
        text: "Name, Slug (dipakai di URL /en/<slug>), Tagline, Summary, Highlights (satu per baris), Subdomain URL, Product code, Accent (warna aksen kartu), Image URL, Sort order, dan Status.",
      },
      {
        label: "Pengaruh ke situs publik",
        text: "kartu brand di beranda, menu Explore di navbar, halaman brand, dan sitemap.",
      },
    ],
    callouts: [
      {
        tone: "important",
        title: "Hati-hati mengubah slug",
        text: "Slug dipakai di navigasi dan URL publik. Pastikan slug baru tidak bentrok dengan halaman lain sebelum menggantinya.",
      },
    ],
  },
  {
    id: "clients",
    title: "Clients — Logo Klien",
    icon: "clients",
    path: "/admin/clients",
    summary:
      "Mengelola logo klien yang tampil di dinding klien halaman beranda sigma-talenta.com.",
    steps: [
      {
        title: "Buka Portal → Clients",
        text: "Super Admin melihat klien semua brand dan bisa memfilter lewat pill brand; Brand Admin hanya melihat klien brandnya.",
      },
      {
        title: "Klik New client",
        text: "Isi nama klien, pilih brand (khusus Super Admin; Brand Admin terkunci), upload logo, lalu atur Status dan Sort order.",
      },
      {
        title: "Simpan",
        text: "Klien berstatus Active milik brand mana pun otomatis tampil di beranda — dinding klien menampilkan gabungan semua brand.",
      },
    ],
    bullets: [
      {
        label: "Logo",
        text: "PNG/JPG/WEBP maksimal 2 MB. Logo PNG transparan paling bagus karena ditampilkan di atas tile putih.",
      },
      {
        label: "Status",
        text: "Active = tampil di beranda; Inactive = disembunyikan.",
      },
      {
        label: "Sort order",
        text: "angka kecil tampil lebih dulu (01, 02, 03, …).",
      },
      {
        label: "Fallback",
        text: "selama belum ada klien Active sama sekali di database, beranda memakai 18 logo klien lama sebagai cadangan. Begitu ada satu klien Active, daftar database menggantikannya.",
      },
    ],
  },
  {
    id: "team",
    title: "Team — Our Team",
    icon: "team",
    path: "/admin/team",
    badge: "Khusus Super Admin",
    summary:
      "Mengatur bagian “Our team” di halaman About (/en/about dan /id/about).",
    bullets: [
      {
        label: "Khusus Super Admin",
        text: "menu Team hanya muncul dan hanya bisa diakses oleh Super Admin. Tim bersifat tingkat perusahaan, bukan per brand.",
      },
      {
        label: "Field",
        text: "Full name, Role (English), Role (Bahasa Indonesia), Photo (opsional, potret, PNG/JPG/WEBP maks 2 MB), Status, dan Sort order.",
      },
      {
        label: "Tanpa foto",
        text: "jika foto kosong, kartu menampilkan inisial nama sebagai pengganti.",
      },
      {
        label: "Fallback",
        text: "selama belum ada anggota Active, halaman About memakai 3 anggota tim lama sebagai cadangan.",
      },
      {
        label: "Bahasa",
        text: "Role English tampil di /en/about; Role Bahasa Indonesia tampil di /id/about.",
      },
    ],
  },
  {
    id: "leads",
    title: "Leads — Pesan Masuk",
    icon: "leads",
    path: "/admin/leads",
    summary: "Kotak masuk pesan dari formulir kontak sigma-talenta.com.",
    bullets: [
      {
        label: "Daftar & filter",
        text: "cari nama/email/WhatsApp dan filter status (NEW, CONTACTED, QUALIFIED, CLOSED, SPAM). Klik baris untuk membuka detail.",
      },
      {
        label: "Detail lead",
        text: "lihat kontak, pesan, dan halaman sumber; ubah Status dan isi Admin note internal.",
      },
      {
        label: "Admin note bersifat internal",
        text: "catatan ini tidak pernah ditampilkan ke pengunjung.",
      },
      {
        label: "Privasi",
        text: "data kontak bersifat privat untuk tim inti — jangan dibagikan ke luar.",
      },
    ],
    callouts: [
      {
        tone: "tip",
        title: "Alur tindak lanjut",
        text: "Biarkan NEW untuk pesan yang belum disentuh, CONTACTED setelah dihubungi, QUALIFIED untuk prospek serius, CLOSED untuk selesai, dan SPAM untuk pesan tidak relevan.",
      },
    ],
  },
  {
    id: "media",
    title: "Media — Pustaka Gambar",
    icon: "media",
    path: "/admin/media",
    summary: "Pustaka file untuk semua gambar dan dokumen di situs.",
    bullets: [
      {
        label: "Upload",
        text: "pilih file atau tarik-lepas ke area upload. Gambar & dokumen maksimal 10 MB; di produksi file disimpan di Cloudflare R2 (di lokal: folder /uploads).",
      },
      {
        label: "Daftar file",
        text: "pratinjau gambar, ukuran file, tautan Open untuk membuka URL file di tab baru, dan tombol Delete.",
      },
      {
        label: "Dipakai di mana",
        text: "gambar konten & cover artikel, logo klien, foto tim, dan gambar brand. Semua tombol upload di form lain otomatis menyimpan file ke Media ini.",
      },
    ],
    callouts: [
      {
        tone: "warning",
        title: "Hapus media berisiko",
        text: "Jika file dihapus, gambar yang memakai URL tersebut di artikel, klien, tim, atau brand akan rusak. Periksa dulu sebelum menghapus.",
      },
    ],
  },
  {
    id: "activity",
    title: "Activity — Log Aktivitas",
    icon: "activity",
    path: "/admin/activity",
    summary:
      "Jejak audit semua aksi admin: login, perubahan konten, event password, dan pengelolaan akun.",
    bullets: [
      {
        label: "Yang dicatat",
        text: "login & login gagal, logout, membuat/mengubah/menghapus konten (artikel, brand, klien, tim, lead, media, layanan, produk), publish/unpublish, ganti & reset password, serta pembuatan/perubahan admin.",
      },
      {
        label: "Filter",
        text: "filter Action, Entity, Product (khusus Super Admin), dan rentang tanggal From–To; klik Apply, atau Reset untuk menghapus semua filter.",
      },
      {
        label: "Detail metadata",
        text: "klik View di kolom Details untuk melihat data tambahan (perubahan field, alasan, dsb.) dalam format JSON.",
      },
      {
        label: "Cakupan peran",
        text: "Super Admin melihat aktivitas semua brand dan bisa memfilter produk; Brand Admin hanya melihat aktivitas brand-nya sendiri.",
      },
      {
        label: "Urutan",
        text: "entri terbaru tampil paling atas; 15 entri per halaman dengan navigasi Previous/Next.",
      },
    ],
    callouts: [
      {
        tone: "important",
        title: "Jejak audit hanya bisa dibaca",
        text: "Halaman ini hanya baca. Entri tercatat otomatis oleh sistem untuk keamanan dan penelusuran.",
      },
    ],
  },
  {
    id: "admins",
    title: "Admins — Kelola Admin",
    icon: "admins",
    path: "/admin/users",
    badge: "Khusus Super Admin",
    summary:
      "Membuat akun admin, mengatur peran & brand, menonaktifkan akun, dan membuat link reset password.",
    steps: [
      {
        title: "Buka Administration → Admins",
        text: "Daftar semua admin dengan pencarian serta filter role/status. Akunmu sendiri ditandai “(you)”.",
      },
      {
        title: "Klik New admin",
        text: "Isi nama, email, password awal (minimal 8 karakter — tombol Generate membuat password acak), Role (Brand admin = satu brand, wajib pilih Brand; Super admin = semua brand), dan Status.",
      },
      {
        title: "Simpan",
        text: "Admin baru login memakai email & password awal, lalu langsung diarahkan ke halaman Change password dan melihat banner sampai password diganti.",
      },
      {
        title: "Mengubah admin",
        text: "Klik Edit untuk mengubah nama, role, brand, atau status. Email tidak dapat diubah. Kamu tidak bisa mengubah role/brand/status akunmu sendiri.",
      },
      {
        title: "Reset password admin lain",
        text: "Klik tombol Reset link (di daftar atau halaman edit) → dialog menampilkan URL reset + tombol Copy + waktu kedaluwarsa. Kirim link itu ke admin yang bersangkutan.",
      },
    ],
    bullets: [
      {
        label: "Link reset password",
        text: "berlaku 24 jam, sekali pakai, dan hanya ditampilkan sekali di dialog. Membuat link baru otomatis membatalkan link sebelumnya. Tidak ada email otomatis — link kamu kirim manual.",
      },
      {
        label: "Menonaktifkan admin",
        text: "ubah Status ke Disabled. Admin tidak bisa login dan sesi aktifnya dicabut; data miliknya tetap tersimpan.",
      },
      {
        label: "Tidak ada tombol hapus admin",
        text: "akun dinonaktifkan, bukan dihapus, agar jejak audit tetap utuh.",
      },
      {
        label: "Super Admin aktif terakhir",
        text: "dilindungi sistem — role/statusnya tidak bisa diturunkan sebelum ada Super Admin aktif lain.",
      },
    ],
    callouts: [
      {
        tone: "important",
        title: "Role menentukan tampilan",
        text: "Super Admin melihat semua brand serta menu Team & Admins. Brand Admin hanya melihat menu Portal, Inbox, Library, dan data brandnya sendiri.",
      },
    ],
  },
  {
    id: "change-password",
    title: "Change Password — Ganti Password",
    icon: "password",
    path: "/admin/account/password",
    summary: "Mengganti password akunmu sendiri — tersedia untuk semua role.",
    steps: [
      {
        title: "Buka Administration → Change password",
        text: "Bisa juga lewat menu akun di kanan atas (klik nama/avatar → Change password).",
      },
      {
        title: "Isi formulir",
        text: "Masukkan current password, lalu new password yang kuat — minimal 8 karakter dengan huruf kecil, huruf besar, angka, dan satu karakter khusus (simbol). Checklist syarat password terisi langsung saat kamu mengetik, dan ikon mata di setiap kolom menampilkan atau menyembunyikan password.",
      },
      {
        title: "Klik Update password",
        text: "Tombol Update password baru aktif setelah semua syarat password tercentang dan konfirmasi cocok. Kamu tetap masuk di sesi ini; sesi di perangkat/browser lain otomatis keluar.",
      },
    ],
    bullets: [
      {
        label: "Password awal",
        text: "setelah login pertama dengan password awal dari Super Admin, kamu diarahkan ke halaman ini. Banner kuning hilang setelah password diganti.",
      },
      {
        label: "Lupa password",
        text: "minta Super Admin membuat Reset link di menu Admins, lalu buka link /admin/reset-password/<token> untuk mengatur password baru.",
      },
      {
        label: "Pesan error",
        text: "“Current password is incorrect.” berarti password lama salah — cek caps lock, atau minta reset link kalau benar-benar lupa.",
      },
      {
        label: "Live validator & ikon mata",
        text: "syarat password (minimal 8 karakter, huruf kecil, huruf besar, angka, dan karakter khusus) langsung diberi centang saat kamu mengetik. Ikon mata di setiap kolom menampilkan atau menyembunyikan password. Aturan yang sama berlaku di halaman reset password dari link Super Admin.",
      },
    ],
    callouts: [
      {
        tone: "warning",
        title: "Jangan menyimpan link reset",
        text: "Link reset bersifat rahasia, sekali pakai, dan kedaluwarsa dalam 24 jam. Jangan di-bookmark atau dibagikan ke orang lain.",
      },
    ],
  },
  {
    id: "faq",
    title: "Tanya Jawab & Kendala Umum",
    icon: "faq",
    summary:
      "Pertanyaan yang paling sering muncul beserta solusi cepatnya.",
    faqs: [
      {
        q: "Kenapa menu Team atau Admins tidak terlihat di sidebar?",
        a: "Kedua menu itu khusus Super Admin. Akun Brand Admin hanya mengelola data brandnya sendiri; minta Super Admin bila perlu perubahan akses.",
      },
      {
        q: "Artikel sudah Published tetapi tidak muncul di /blog?",
        a: "Periksa status (harus Published), brand yang dipilih, dan slug. Halaman publik memperbarui diri saat kamu menyimpan dari admin; perubahan di luar admin bisa tertunda sekitar 60 detik. Pastikan juga kamu melihat blog utama /en/blog atau /id/blog, bukan halaman brand.",
      },
      {
        q: "Kenapa di /id artikelnya berbahasa Inggris?",
        a: "Versi Bahasa Indonesia masih kosong, jadi situs menampilkan versi English sebagai fallback. Buka artikel di admin → tab Bahasa Indonesia → isi judul, excerpt, dan kontennya.",
      },
      {
        q: "Apakah brand artikel bisa dipindah setelah dibuat?",
        a: "Tidak. Brand terkunci setelah artikel dibuat. Buat artikel baru di brand tujuan lalu pindahkan isinya.",
      },
      {
        q: "Gambar di dalam artikel tidak tampil?",
        a: "Upload ulang lewat ikon gambar di toolbar (PNG/JPG/WEBP maks 2 MB), pastikan proses upload selesai (ada notifikasi “Image inserted.”), dan jangan menghapus file tersebut di menu Media.",
      },
      {
        q: "Upload logo klien atau foto tim gagal?",
        a: "Pastikan format PNG/JPG/WEBP dan ukuran maksimal 2 MB. Untuk foto tim gunakan orientasi potret agar rapi di kartu.",
      },
      {
        q: "Muncul pesan slug sudah dipakai (409)?",
        a: "Slug harus unik di dalam satu brand. Ganti slug artikel, misalnya dengan menambah kata pembeda.",
      },
      {
        q: "Kenapa saya tidak bisa mengubah role atau menonaktifkan akun sendiri?",
        a: "Ini proteksi agar tidak ada admin yang mengunci dirinya sendiri. Minta Super Admin lain untuk mengubahnya, atau hubungi pemilik akun utama.",
      },
      {
        q: "Di mana melihat pesan dari formulir kontak website?",
        a: "Di menu Inbox → Leads. Buka detail pesan untuk mengubah status dan menulis catatan internal.",
      },
      {
        q: "Apakah perubahan langsung tampil di situs publik?",
        a: "Ya. Setelah klik simpan, halaman publik yang terkait di-refresh otomatis (beranda, About, blog, dan halaman detail artikel). Untuk perubahan yang dilakukan di luar console, tunggu paling lama sekitar 60 detik.",
      },
      {
        q: "Password baru saya ditolak saat ganti atau reset password, kenapa?",
        a: "Password baru wajib minimal 8 karakter dan mengandung huruf kecil, huruf besar, angka, serta satu karakter khusus (misalnya ! @ # $ %). Checklist di bawah kolom password menunjukkan syarat mana yang belum terpenuhi, dan tombol simpan baru aktif setelah semuanya tercentang serta konfirmasi password cocok.",
      },
    ],
  },
];
