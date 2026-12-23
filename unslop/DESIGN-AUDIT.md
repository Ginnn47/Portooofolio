# Audit awal portofolio Afrizal

**Koreksi audit awal, 19 dari 26 pemeriksaan yang berlaku lulus (73/100).** Penilaian awal C3 dan L1 terlalu luas dan dikoreksi di bawah. Angka ini mengukur kesesuaian terhadap preferensi checklist Unslop. Bukti visual mendukung penilaian keterbacaan dan fungsi, sementara asal pembuatan konten tetap tidak dapat ditentukan. Nomor baris mengacu pada versi awal.

Arahan terbaru pengguna adalah mempertahankan desain yang sudah dibangun dan melakukan perbaikan terbatas. Desain gelap, LightPillar, tiga adegan, animasi proyek, susunan profil, folder foto, serta konten asli sudah dipulihkan. Arah desain ulang berwarna krem sudah dibatalkan.

| Aspek | Lulus | Bukti dan penilaian |
|---|---|---|
| Tipografi | 3/5 | T1 lulus, bobot yang dominan 400 dan 500. T2 lulus, nama dan teks memakai keluarga berbeda. T3 gagal, judul Projects memiliki line-height 0,88 dan Profile 0,73 (globals.css 489, 720). T4 lulus, judul memakai tracking rapat. T5 gagal, label seluler turun sampai 8,32 px sementara judul Profile mencapai 22vw (globals.css 1341). |
| Spasi | 2/3 | S1 lulus pada pemindaian kelas. S2 lulus, sampul dan arsip memiliki ritme berbeda. S3 gagal, tautan 01 hanya 12,2 × 13,2 px pada layar 375 px. |
| Warna | 3/4 | C1 dan C4 lulus, halaman memakai warna kustom dengan hitam dan putih yang dilunakkan. C2 gagal menurut preferensi satu aksen pada checklist, tetapi merah dan biru merupakan bagian dari konsep tiga adegan pengguna. C3 lulus untuk sampel solid yang diuji (6 pasangan di beranda dan 7 di profil). Kontras area bergerak belum diukur, sehingga hasil tersebut memiliki cakupan terbatas. C5 tidak berlaku, tanpa status berwarna. |
| Permukaan | 3/3 | R1–R3 lulus. Media bersudut tegas, lipatan dan bayangan terkonsentrasi pada folder, tanpa tumpukan ring dan bayangan kartu. |
| Ikon dan gambar | 2/3 | I1 dan I2 lulus, ikon kontak memiliki stroke yang konsisten dan tidak menggunakan emoji. I3 gagal, setiap studi kasus menyisakan ruang logo kosong (ProjectSection.tsx, project-brand-slot). Gambar aplikasi dan foto profil riil sudah tersedia. |
| Gerak | 3/4 | M1 gagal, judul, gambar, metadata dan paragraf di enam proyek memakai urutan reveal yang sama (ProjectSection.tsx 31). M2–M4 lulus, transisi spesifik, jalur reduced motion, hover dan fokus tersedia. |
| Ketahanan | 1/1 | X2 lulus, lebar konten sesuai viewport pada keempat ukuran. X1 dan X3 tidak berlaku untuk data statis tanpa formulir. |
| Tata letak | 2/3 | L1 lulus, hero tiga adegan tidak memuat rangkaian judul, dua tombol, dan tiga kartu ikon yang disebut checklist. L2 gagal menurut checklist pada empat bab profil dengan komposisi folder, intro dan daftar yang sama (ProfileContent.tsx, profile-editorial-grid). Pengulangan ini juga berfungsi sebagai format arsip yang konsisten. L3 tidak berlaku, tanpa grid kartu. L4 lulus, cahaya memberi kedalaman. |

## Perbaikan terbatas dan hasil review

1. **Tautan proyek diperbaiki.** Klik indeks dan tautan langsung sekarang membuka adegan proyek dahulu, kemudian menggulir ke target. Tautan HOME / WORK membuka kembali adegan tengah. Pengujian mencakup reload dan klik ulang hash yang sama.
2. **Area klik diperbesar (S3).** Tautan navigasi berukuran minimum 44 x 44 px. Tombol perpindahan adegan dan CTA memiliki tinggi minimum 44 px. Judul target proyek diberi jarak terhadap navigasi tetap.
3. **Format profil ponsel dirapikan (T5).** Pada lebar maksimum 520 px, judul rincian menjadi 14 px, narasi rincian 13 px, dan tanggal 12 px. Tanggal ditempatkan di baris tersendiri agar judul tidak terdesak.
4. **Konten dummy masih membutuhkan pengisian (I3).** Tahun, peran, dan logo yang belum tersedia masih tampil sebagai TODO sesuai materi awal. Ini merupakan catatan penyelesaian konten untuk versi publik.
5. **Review lanjutan gerak dan tipografi (M1, T3).** Animasi dan judul rapat mengikuti desain asli. Pengujian keterbacaan saat bergerak dapat menjadi dasar penyesuaian berikutnya bersama pengguna.

Build dan lint lulus. Beranda dan profil memiliki overflow horizontal 0 px pada lebar 375, 768, 1024, dan 1440 px. Folder foto dapat dibuka pada desktop dan ponsel. Uji navigasi berjalan pada gerak normal dan prefers-reduced-motion. Pengujian browser memakai Chromium lokal.

[Preview desktop dipulihkan](screenshots/restored/1440.png) · [Preview ponsel dipulihkan](screenshots/restored/375.png) · [Profil ponsel](screenshots/restored/profile-375.png)

[Bukti 375](screenshots/before/375.png) · [768](screenshots/before/768.png) · [1024](screenshots/before/1024.png) · [1440](screenshots/before/1440.png) · [Proyek](screenshots/before/project-detail.png) · [Profil](screenshots/before/profile-detail.png)

Slop-scan memeriksa 23 berkas sumber dan tidak menemukan pola kelas yang ditandai. Temuan di atas berasal dari pemeriksaan visual, CSS dan interaksi di Chromium.

