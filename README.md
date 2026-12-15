# Portal Lowongan Magang & Karier Mahasiswa

Platform web penghubung antara mitra perusahaan/instansi penyedia magang dengan mahasiswa tingkat akhir untuk publikasi lowongan, manajemen profil akademik, unggah CV, pengajuan lamaran, dan seleksi berkas.

## Identitas Kelompok
* **Mata Kuliah:** Praktikum Pemrograman Web (IFRWP5151)
* **Institusi:** Teknik Informatika — Institut Teknologi Garut
* **Ketua Kelompok:** Albar
* **Anggota Kelompok:**
  1. Albar (Ketua)
  2. Azhari Ahmad Fauzani (2406107)
  3. Haikal Muhammad Rafi

## Fitur Utama Aplikasi
* **Autentikasi Multi-Role:** Registrasi dan login dengan pembagian hak akses (**Mahasiswa** dan **Perusahaan**) menggunakan *HTTP-Only Cookie* dan proteksi rute (`proxy.ts`).
* **Manajemen Profil & CV Mahasiswa:** Pengisian biodata akademik serta unggah berkas CV dengan validasi format `.pdf` dan batas ukuran file.
* **CRUD Lowongan Magang (Perusahaan):** Pembuatan, pembacaan, pembaruan, dan penghapusan lowongan magang.
* **Eksplorasi & Filter Lowongan:** Pencarian kata kunci serta filter berdasarkan lokasi dan kategori bidang.
* **Pengajuan & Seleksi Lamaran:** Validasi pencegahan lamaran ganda oleh mahasiswa, pembaruan status seleksi oleh perusahaan (`Terkirim`, `Direview`, `Wawancara`, `Diterima`, `Ditolak`), dan pemantauan riwayat lamaran pada dashboard mahasiswa.

## Teknologi yang Digunakan
* **Framework & Bahasa:** Next.js 16 (App Router) & TypeScript
* **Styling & UI:** Tailwind CSS, shadcn/ui, & Lucide React
* **Database & ORM:** MySQL (XAMPP) & Prisma ORM
* **Keamanan & Autentikasi:** Server Actions, `bcryptjs`, & HTTP-Only Session

## Cara Menjalankan Proyek di Lokal
1. Buka **XAMPP Control Panel**, lalu jalankan **Apache** dan **MySQL** (Port `3306`).
2. Buka `http://localhost/phpmyadmin` dan buat database baru bernama `db_portal_magang`.
3. Salin file `.env.example` menjadi `.env`, lalu pastikan konfigurasi koneksi database sudah sesuai:
   ```env
   DATABASE_URL="mysql://root:@127.0.0.1:3306/db_portal_magang"