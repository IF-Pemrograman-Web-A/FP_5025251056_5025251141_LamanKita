# Frontend — LamanKita (React + Tailwind CSS)

Dokumentasi khusus untuk bagian **frontend** proyek akhir **LamanKita** (Tema T1 — Profile Page + Content Editor), mata kuliah Pemrograman Web A (EF234301) Teknik Informatika ITS.

Aplikasi ini dirancang sederhana agar mudah dipahami dan dipresentasikan. Seluruh penyusunan *payload* dan komunikasi ke REST API backend dipusatkan di satu file (`src/api/app.js`), sementara file `.jsx` fokus pada tampilan dan form.

## Teknologi yang Digunakan
- **React 18** (dengan **Vite** sebagai build tool)
- **Tailwind CSS** untuk desain responsif (HP, tablet, desktop)
- **DOMPurify** untuk membersihkan HTML dari content editor agar aman dari XSS saat ditampilkan ke halaman publik
- **Fetch API** bawaan browser dengan `credentials: 'include'` untuk mengirim cookie JWT admin

## Struktur Folder
```text
frontend/
├── .env.example              # Contoh konfigurasi alamat backend
├── .gitignore                # Daftar file/folder yang tidak di-commit ke GitHub
├── index.html                # Kerangka HTML utama tempat React dipasang
├── package.json              # Daftar library dan script (dev, build, preview)
├── postcss.config.js         # Konfigurasi plugin CSS untuk Tailwind
├── tailwind.config.js        # Konfigurasi file yang dipindai Tailwind
├── vite.config.js            # Konfigurasi Vite (server lokal port 5173)
└── src/
    ├── main.jsx              # Titik masuk React ke index.html
    ├── index.css             # Import Tailwind + styling isi content editor
    ├── App.jsx               # Pengatur halaman (home/login/admin/preview) & cek sesi login
    ├── api/
    │   └── app.js            # Pusat pengolahan payload & request ke REST API PHP
    ├── components/
    │   ├── Navbar.jsx        # Navigasi responsif (desktop & menu HP)
    │   ├── Toast.jsx         # Notifikasi pesan sukses/gagal sementara
    │   ├── ModalKonfirmasi.jsx # Dialog konfirmasi sebelum hapus data
    │   └── SimpleEditor.jsx  # Content editor (tebal, daftar, tautan, sisip gambar)
    └── pages/
        ├── HomePage.jsx      # Halaman profil publik + mode pratinjau draf + form kontak
        ├── LoginPage.jsx     # Form login khusus pemilik (tanpa register)
        └── AdminPage.jsx     # Dashboard admin (Profil, Sections, Proyek, Pesan)
```

## Penjelasan Fitur & Halaman

### 1. Halaman Publik (`HomePage.jsx`)
- Menampilkan biodata pemilik (nama, moto, lokasi, foto profil), daftar *section* (`published`), dan proyek portofolio (`published`).
- Menyediakan **form kontak** bagi pengunjung yang mengirim pesan ke kotak masuk pemilik (`POST /api/messages`).
- Juga dipakai ulang untuk **Mode Pratinjau Admin** dengan prop `preview={true}` sehingga konten berstatus `draft` ikut tampil dengan banner penanda.

### 2. Halaman Login Pemilik (`LoginPage.jsx`)
- Form login khusus pemilik (`username` atau `email` + `password`).
- Tidak menyediakan halaman *register* karena website ini hanya dimiliki oleh tim pemilik dan pengunjung hanya bisa melihat serta mengirim pesan.

### 3. Dashboard Admin (`AdminPage.jsx`)
Terdiri dari 4 tab:
- **Profil Utama:** Ubah nama, moto, lokasi, dan unggah foto profil (`usage_type: "logo"`).
- **Sections:** Tambah, edit, hapus, ubah status (`draft`/`published`), dan atur urutan *section* menggunakan `SimpleEditor`.
- **Proyek:** Tambah, edit, hapus, ubah status (`draft`/`published`), tautan proyek, dan unggah gambar thumbnail (`usage_type: "thumbnail"`).
- **Pesan:** Lihat daftar pesan masuk dari pengunjung, tandai sudah dibaca / belum dibaca, dan hapus pesan.

### 4. Pusat Pengolahan Data & API (`src/api/app.js`)
Semua form di komponen React hanya mengirimkan state form ke fungsi-fungsi di file ini. Di dalam `app.js`, data dirapikan menjadi *payload* yang sesuai dengan backend PHP lalu dikirim menggunakan `fetch()`:

| Fungsi | Method & Endpoint | Akses | Kegunaan |
| :--- | :--- | :--- | :--- |
| `checkAuth()` | `GET /api/auth` | Publik | Mengecek apakah sesi admin sedang aktif |
| `loginAdmin(form)` | `POST /api/auth` | Publik | Login pemilik & menyimpan cookie JWT |
| `logoutAdmin()` | `DELETE /api/auth` | Publik | Logout pemilik & menghapus cookie JWT |
| `getProfile(preview)` | `GET /api/profile` atau `/profile/preview` | Publik / Admin | Ambil profil, section, dan proyek |
| `saveProfile(form)` | `PUT /api/profile` | Admin | Simpan perubahan profil & foto profil |
| `getSections()` | `GET /api/sections` | Admin | Ambil semua section (draft & published) |
| `saveSection(form)` | `POST` / `PUT /api/sections` | Admin | Tambah atau ubah section (otomatis merapikan `slug`) |
| `toggleSectionStatus(section)` | `PATCH /api/sections/{id}` | Admin | Ubah cepat status `draft` ↔ `published` |
| `deleteSection(id)` | `DELETE /api/sections/{id}` | Admin | Hapus section |
| `getProjects()` | `GET /api/projects` | Admin | Ambil semua proyek |
| `saveProject(form)` | `POST` / `PUT /api/projects` | Admin | Tambah atau ubah proyek |
| `toggleProjectStatus(project)` | `PATCH /api/projects/{id}` | Admin | Ubah cepat status `draft` ↔ `published` |
| `deleteProject(id)` | `DELETE /api/projects/{id}` | Admin | Hapus proyek |
| `uploadMedia(file, usageType, altText)` | `POST /api/media` | Admin | Validasi & upload gambar (`FormData`, maks 5 MB) |
| `getMessages()` | `GET /api/messages` | Admin | Ambil semua pesan masuk |
| `sendMessage(form)` | `POST /api/messages` | Publik | Kirim pesan dari form kontak pengunjung |
| `toggleMessageRead(message)` | `PATCH /api/messages/{id}` | Admin | Tandai pesan sudah dibaca / belum dibaca |
| `deleteMessage(id)` | `DELETE /api/messages/{id}` | Admin | Hapus pesan |
| `deleteByType(type, id)` | — | Admin | Helper hapus umum untuk `ModalKonfirmasi` |
| `getMediaUrl(filePath)` | — | — | Menggabungkan path relatif `uploads/...` dengan `BACKEND_URL` |

### 5. Komponen Pendukung
- **`SimpleEditor.jsx`:** Editor teks ringan berbasis `contentEditable` tanpa library berat. Mendukung teks tebal (`B`), daftar poin (`•`), tautan, dan sisip gambar yang otomatis diunggah ke `/api/media`.
- **`Navbar.jsx`:** Navigasi responsif dengan tombol menu di layar HP dan tombol berbeda antara pengunjung vs pemilik yang sedang login.
- **`Toast.jsx`:** Menampilkan pesan sukses/gagal selama 3,5 detik tanpa reload halaman.
- **`ModalKonfirmasi.jsx`:** Meminta konfirmasi pengguna sebelum menghapus section, proyek, atau pesan.

## Cara Menjalankan di Lokal
1. Masuk ke folder `frontend/`:
   ```bash
   cd frontend
   ```
2. Salin file `.env.example` menjadi `.env`, lalu sesuaikan alamat root backend PHP:
   ```env
   VITE_BACKEND_URL=http://localhost/lamankita/backend
   ```
3. Install dependency:
   ```bash
   npm install
   ```
4. Jalankan server lokal:
   ```bash
   npm run dev
   ```
5. Buka `http://localhost:5173` di browser.

> **Catatan:** Pastikan nilai `CORS_ORIGIN` di `backend/.env` sudah diarahkan ke `http://localhost:5173` agar cookie JWT admin tidak diblokir browser.

## Build untuk Production (Deploy)
1. Ubah `VITE_BACKEND_URL` di `.env` (atau pengaturan environment hosting) ke URL backend HTTPS.
2. Jalankan:
   ```bash
   npm run build
   ```
3. Folder hasil build (`dist/`) siap di-deploy ke layanan hosting frontend (misalnya Vercel, Netlify, atau folder publik server).

## File yang Tidak Di-commit ke GitHub
- `.env` (berisi konfigurasi environment lokal/production)
- `node_modules/` (bisa dibuat ulang dengan `npm install`)
- `dist/` (hasil `npm run build`)
