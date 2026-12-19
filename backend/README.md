# Dokumentasi REST API — LamanKita (Profile Page + Content Editor)

> Last Update: 12/12/2026  

## Base URL

> **Contoh Pemanggilan Lengkap:**
> - Profil publik: `GET http://localhost/lamankita/backend/api/profile`
> - Login admin: `POST http://localhost/lamankita/backend/api/auth`

---

## Aturan Integrasi Frontend (`app.js`)
1. **Wajib Cookie JWT**: Setiap `fetch()` ke endpoint admin **wajib** menyertakan `credentials: 'include'` agar cookie sesi admin (`admin_jwt_token`) terkirim dan tersimpan otomatis di browser.
2. **Format Payload**: Semua request (`POST`, `PUT`, `PATCH`) mengirim JSON (`Content-Type: application/json`), **kecuali** upload file gambar (`/media`) yang menggunakan `FormData`.
3. **Akses Publik vs Admin**: Pengunjung biasa tidak perlu login. Panggil `GET /auth` saat halaman dimuat untuk mengecek apakah tombol mode edit admin perlu ditampilkan.
4. **Path Gambar (`file_path`)**: Response `logo_url`, `thumbnail_url`, dan `file_path` mengembalikan path relatif seperti `uploads/nama_file.png`. Untuk menampilkannya di `<img>`, gabungkan dengan root folder backend:
   `http://localhost/lamankita/backend/uploads/nama_file.png`

---

## Daftar Endpoint (Relatif terhadap `Base URL`)

### 1. Autentikasi Admin (`/auth`)
| Method | Endpoint | Akses | Kegunaan | Payload Request |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/auth` | Publik | Cek apakah admin sedang login (`logged_in: true/false`) | - |
| `POST` | `/auth` | Publik | Login pemilik/admin & menyimpan cookie JWT | `{"username": "admin", "password": "..."}` |
| `DELETE` | `/auth` | Publik | Logout admin (menghapus cookie JWT) | - |

---

### 2. Profil Utama & Halaman Publik (`/profile`)
| Method | Endpoint | Akses | Kegunaan | Payload Request |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/profile` | Publik | Ambil biodata pemilik + semua `sections` & `projects` yang berstatus `published` | - |
| `GET` | `/profile/preview` | Admin | Ambil biodata + semua `sections` & `projects` termasuk yang masih `draft` | - |
| `PUT` | `/profile` | Admin | Update biodata pemilik & foto profil (`logo_media_id`) | `{"name": "...", "moto": "...", "location": "...", "logo_media_id": 1}` |

---

### 3. Manajemen Section Halaman (`/sections`)
Digunakan untuk segmen halaman seperti *Tentang*, *Pengalaman*, *Keahlian*, dll.

| Method | Endpoint | Akses | Kegunaan | Payload Request |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/sections` | Admin | Ambil seluruh daftar section (draft & published) | - |
| `GET` | `/sections/{id}` | Admin | Ambil detail 1 section berdasarkan ID | - |
| `POST` | `/sections` | Admin | Tambah section baru | `{"slug": "tentang", "title": "Tentang Saya", "content": "<p>...</p>", "sort_order": 1, "status": "published"}` |
| `PUT` | `/sections/{id}` | Admin | Edit seluruh isi section | `{"slug": "tentang", "title": "...", "content": "...", "sort_order": 1, "status": "published"}` |
| `PATCH` | `/sections/{id}` | Admin | Ubah status (`draft`/`published`) atau urutan (`sort_order`) saja | `{"status": "published"}` atau `{"sort_order": 2}` |
| `DELETE` | `/sections/{id}` | Admin | Hapus section permanen | - |

---

### 4. Manajemen Proyek Portofolio (`/projects`)
| Method | Endpoint | Akses | Kegunaan | Payload Request |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/projects` | Admin | Ambil semua proyek beserta `thumbnail_url` | - |
| `GET` | `/projects/{id}` | Admin | Ambil detail 1 proyek | - |
| `POST` | `/projects` | Admin | Tambah proyek baru | `{"title": "Web App", "description": "...", "thumbnail_media_id": 2, "project_url": "https://...", "status": "published"}` |
| `PUT` | `/projects/{id}` | Admin | Edit proyek yang ada | `{"title": "...", "description": "...", "thumbnail_media_id": 2, "project_url": "...", "status": "published"}` |
| `PATCH` | `/projects/{id}` | Admin | Toggle status cepat (`draft` / `published`) | `{"status": "draft"}` |
| `DELETE` | `/projects/{id}` | Admin | Hapus proyek | - |

---

### 5. Upload & Galeri Media (`/media`)
> **Alur Upload**: Upload gambar dulu ke `POST /media` $\rightarrow$ ambil `data.id` (atau `data.file_path` untuk rich-text editor) $\rightarrow$ masukkan `id` tersebut ke field `logo_media_id` atau `thumbnail_media_id`.

| Method | Endpoint | Akses | Kegunaan | Payload Request |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/media` | Admin | Lihat semua gambar yang pernah diunggah | - |
| `POST` | `/media` | Admin | Upload gambar (`JPG`, `PNG`, `WEBP`, `GIF`) | `FormData`: `file` (File), `usage_type` (`logo`/`thumbnail`/`editor`), `alt_text` (opsional) |
| `DELETE` | `/media/{id}` | Admin | Hapus file fisik gambar & data di database | - |

---

### 6. Form Kontak & Kotak Masuk (`/messages`)
| Method | Endpoint | Akses | Kegunaan | Payload Request |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/messages` | Publik | Pengunjung mengirim pesan lewat form kontak | `{"sender_name": "Budi", "sender_email": "budi@mail.com", "subject": "Tanya Proyek", "message_body": "Halo..."}` |
| `GET` | `/messages` | Admin | Lihat semua pesan masuk (terbaru di atas) | - |
| `PATCH` | `/messages/{id}` | Admin | Tandai pesan sudah dibaca / belum dibaca | `{"is_read": 1}` |
| `DELETE` | `/messages/{id}` | Admin | Hapus pesan | - |

---

## Contoh Helper `fetch()` di `app.js`
```javascript
const BACKEND_ROOT = 'http://localhost/lamankita/backend';
const API_BASE_URL = `${BACKEND_ROOT}/api`;

async function apiRequest(endpoint, method = 'GET', payload = null) {
  const options = {
    method,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' }
  };

  if (payload) {
    options.body = JSON.stringify(payload);
  }

  const res = await fetch(`${API_BASE_URL}${endpoint}`, options);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Terjadi kesalahan pada server');
  }
  return data;
}