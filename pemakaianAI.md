# Pemakaian AI

Dokumen ini menjelaskan pemakaian AI pada proyek **LamanKita** (Final Project Pemrograman Web).

## Tools AI

| Tools |
|---|
| Google Gemini | 

## Ringkasan Pemakaian

Gemini dipakai sebagai asisten untuk *debugging*, penambahan fitur frontend, deployment, dan dokumentasi. Kode dari AI dijalankan sendiri, dan pesan error yang muncul dikirim kembali ke AI untuk diperbaiki.

| No | Kebutuhan | Prompt yang digunakan (ringkas) | Hasil |
|---|---|---|---|
| 1 | Setup dan debugging frontend | Menanyakan error `'vite' is not recognized`, error import `./api/api`, dan error `does not provide an export named 'apiRequest'` | Menjalankan `npm install`, menyesuaikan nama file import menjadi `app.js`, dan menambahkan `export` pada fungsi `apiRequest` |
| 2 | Git | Menanyakan error `git checkout` karena nama branch bentrok dengan folder, ubah nama branch, dan ubah pesan commit | Memakai `git switch`, rename branch lewat nama sementara, dan `git commit --amend` |
| 3 | Dark mode | Menanyakan cara menambah dark mode pada Tailwind | `darkMode: 'class'`, tombol toggle di Navbar, dan pasangan class `dark:` pada komponen |
| 4 | PWA dan notifikasi | Berdiskusi tentang PWA (`manifest.json`, `sw.js`) dan notifikasi pesan masuk | Tombol Install, Service Worker, dan notifikasi pesan baru lewat polling `getMessages()` |
| 5 | Deployment ke Farmedia | Menanyakan cara hosting tanpa terminal, build frontend, upload backend, import database, dan error 500 | Build dengan `vite build`, upload `dist/`, `backend/`, dan `vendor/`, mengatur `.env`, memperbaiki path `vendor/autoload.php`, dan mengisi `JWT_SECRET` |
| 6 | Database lokal | Menanyakan phpMyAdmin/MySQL XAMPP yang selalu crash dan cara membuat user admin | Pemulihan MySQL, `mysqldump` dengan mengabaikan tabel yang rusak, dan membuat user admin dengan hash `password_hash` |
| 7 | Perbaikan tampilan | Menanyakan teks panjang yang keluar dari border, tombol balas email (`mailto`), dan pintasan Tab (*skip link*) | Class `break-words`/`line-clamp`, tautan `mailto:`, dan *skip link* dengan `sr-only` |
| 8 | Fitur ubah password | Bertanya terkait apakah perlu menambah form ubah password dan method `PUT` pada `/auth` | Form Keamanan Akun di frontend, fungsi `changePassword` di `app.js`, dan `case 'PUT'` di `auth.php`; typo PHP diperbaiki lewat diskusi |
| 9 | Modal konfirmasi logout | Meminta konfirmasi sebelum logout dan menanyakan tombol logout yang macet pada percobaan kedua | `ModalKonfirmasi` dibuat lebih modular (teks tombol lewat props) dan `finally { setLogouting(false) }` ditambahkan |
| 12 | Dokumentasi dan pengujian | Membantu membuat Postman Collection dari list endpoint yang ada, dan membuat E2E test dengan Playwright | Outline laporan, file `postman_collection.json`, dan `tests/lamankita.spec.js` (selector tab dan race condition logout diperbaiki sampai 11 test lulus) |

[← Kembali ke README](README.md)
