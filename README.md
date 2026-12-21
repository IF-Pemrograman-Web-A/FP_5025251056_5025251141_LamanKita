# FP_5025251056_5025251141_LamanKita
# LamanKita

**Final Project Pemrograman Web — T1: Profile Page + Content Editor**

| | |
|---|---|
| **Aplikasi (produksi)** | https://lamankita.ikiaku.my.id |
| **Anggota** | Muhammad Fahmi Ilmi (5025251141) · Sulthaan Daffaa' Hadiansyach (5025251056) |
| **Pemakaian AI** | [pemakaianAI.md](pemakaianAI.md) |
| **Demo** | https://drive.google.com/file/d/1qd_crl1M2jZevbyj3rnYiAF1Hx6faxIB/view?usp=sharing |

---

## Deskripsi

**LamanKita** adalah website profil/portofolio yang seluruh isinya dapat diubah oleh pemilik melalui dashboard, tanpa menyentuh kode. Pemilik dapat mengelola profil, *section* konten (dengan rich text editor), proyek portofolio, media, dan membaca pesan masuk dari pengunjung.

### Roles

| Role | Hak akses |
|---|---|
| **Pemilik (Admin)** | Login, mengelola profil, section, proyek, media, dan kotak pesan; melihat pratinjau konten *draft*; ubah password; logout. |
| **Pengunjung (Publik)** | Melihat halaman profil publik (tentang, pengalaman, proyek, kontak) dan mengirim pesan melalui form kontak. |

### Fitur Utama

- Halaman profil publik
- Autentikasi pemilik (login, logout, ubah password)
- Content editor (teks tebal, daftar, tautan, sisip gambar)
- CRUD section dan proyek portofolio
- Unggah media (JPG/PNG/WEBP/GIF, maks. 5 MB)
- Status *draft* / *published* dan pratinjau admin
- Form kontak → kotak pesan pemilik
- PWA dan mode gelap/terang

### Tech Stack

| Lapisan | Teknologi |
|---|---|
| Frontend | React, Vite, Tailwind CSS, DOMPurify (sanitasi HTML), PWA |
| Backend | PHP 8.2 REST API |
| Autentikasi | JWT (cookie `HttpOnly`) |
| Basis data | MySQL (PDO, *prepared statements*) |
| Deployment | Farmedia |

### Struktur Repository

```
backend/    REST API PHP
frontend/   Aplikasi React + Vite
docs/       Dokumen perencanaan
```

---

## ERD

```mermaid
erDiagram
    users ||--o{ sections : memiliki
    users ||--o{ projects : memiliki
    users ||--o{ messages : menerima
    media ||--o{ users : "logo_media_id"
    media ||--o{ projects : "thumbnail_media_id"

    users {
        int id PK
        string username
        string name
        string email
        string password_hash
        string moto
        string location
        int logo_media_id FK
        timestamp created_at
        timestamp updated_at
    }
    sections {
        int id PK
        int user_id FK
        string slug
        string title
        text content
        int sort_order
        enum status "draft | published"
        timestamp created_at
        timestamp updated_at
    }
    projects {
        int id PK
        int user_id FK
        string title
        text description
        int thumbnail_media_id FK
        string project_url
        enum status "draft | published"
        timestamp created_at
        timestamp updated_at
    }
    media {
        int id PK
        string file_name
        string file_path
        string mime_type
        string usage_type "logo | thumbnail | editor"
        int file_size
        string alt_text
        timestamp created_at
    }
    messages {
        int id PK
        int user_id FK
        string sender_name
        string sender_email
        string subject
        text message_body
        bool is_read
        timestamp created_at
    }
```

---

## Endpoint REST API

Semua endpoint berada di bawah awalan `/api`. Endpoint berakses **Admin** memerlukan cookie JWT yang valid.

| Method | Endpoint | Akses | Fungsi |
|---|---|---|---|
| GET | `/auth` | Publik | Cek status login admin |
| POST | `/auth` | Publik | Login dan set cookie JWT |
| PUT | `/auth` | Admin | Ubah password |
| DELETE | `/auth` | Publik | Logout (hapus cookie JWT) |
| GET | `/profile` | Publik | Biodata + section dan proyek *published* |
| GET | `/profile/preview` | Admin | Biodata + seluruh section dan proyek (termasuk *draft*) |
| PUT | `/profile` | Admin | Ubah nama, moto, lokasi, foto profil |
| GET | `/sections`, `/sections/{id}` | Admin | Daftar / detail section |
| POST | `/sections` | Admin | Tambah section |
| PUT | `/sections/{id}` | Admin | Edit section |
| PATCH | `/sections/{id}` | Admin | Ubah status atau urutan |
| DELETE | `/sections/{id}` | Admin | Hapus section |
| GET | `/projects`, `/projects/{id}` | Admin | Daftar / detail proyek |
| POST | `/projects` | Admin | Tambah proyek |
| PUT | `/projects/{id}` | Admin | Edit proyek |
| PATCH | `/projects/{id}` | Admin | Ubah status proyek |
| DELETE | `/projects/{id}` | Admin | Hapus proyek |
| GET | `/media` | Admin | Daftar media |
| POST | `/media` | Admin | Unggah gambar (JPG/PNG/WEBP/GIF) |
| DELETE | `/media/{id}` | Admin | Hapus berkas dan datanya |
| POST | `/messages` | Publik | Kirim pesan dari form kontak |
| GET | `/messages` | Admin | Daftar pesan masuk |
| PATCH | `/messages/{id}` | Admin | Tandai dibaca / belum dibaca |
| DELETE | `/messages/{id}` | Admin | Hapus pesan |

---

## Pemakaian AI

Penjelasan pemakaian AI beserta tautan percakapan yang dibagikan ada di [pemakaianAI.md](pemakaianAI.md).
