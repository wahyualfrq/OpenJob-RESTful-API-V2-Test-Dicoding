# OpenJob RESTful API V1

RESTful API untuk platform rekrutmen kerja internal perusahaan. Dibangun menggunakan **Node.js**, **Express.js**, dan **PostgreSQL**.

## 📋 Daftar Isi

- [Teknologi](#-teknologi)
- [Struktur Proyek](#-struktur-proyek)
- [Prasyarat](#-prasyarat)
- [Instalasi](#-instalasi)
- [Konfigurasi Environment](#-konfigurasi-environment)
- [Menjalankan Aplikasi](#-menjalankan-aplikasi)
- [Database Migrations](#-database-migrations)
- [ERD (Entity Relationship Diagram)](#-erd-entity-relationship-diagram)
- [API Endpoints](#-api-endpoints)
- [Autentikasi](#-autentikasi)
- [Pengujian dengan Postman](#-pengujian-dengan-postman)

## 🛠 Teknologi

| Teknologi | Keterangan |
|---|---|
| Node.js | Runtime JavaScript |
| Express.js | Web framework |
| PostgreSQL | Database relasional |
| node-pg-migrate | Database migration tool |
| Joi | Data validation |
| JSON Web Token | Autentikasi berbasis token |
| bcrypt | Password hashing |
| multer | File upload (multipart/form-data) |
| nanoid | Unique ID generator |
| nodemon | Development auto-restart |

## 📁 Struktur Proyek

```
├── migrations/                     # Database migration files
│   ├── 1769591657553_create-table-users.js
│   ├── 1769591657554_create-table-authentications.js
│   ├── 1769591657555_create-table-companies.js
│   ├── 1769591657556_create-table-categories.js
│   ├── 1769591657557_create-table-jobs.js
│   ├── 1769591657558_create-table-applications.js
│   ├── 1769591657559_create-table-bookmarks.js
│   └── 1769591657560_create-table-documents.js
├── src/
│   ├── config/
│   │   └── database.js             # PostgreSQL connection pool
│   ├── middlewares/
│   │   ├── auth.js                 # JWT authentication middleware
│   │   ├── validate.js             # Joi validation middleware
│   │   └── errorHandler.js         # Global error handler
│   ├── routes/
│   │   ├── users.js                # /users endpoints
│   │   ├── authentications.js      # /authentications endpoints
│   │   ├── companies.js            # /companies endpoints
│   │   ├── categories.js           # /categories endpoints
│   │   ├── jobs.js                 # /jobs endpoints
│   │   ├── applications.js         # /applications endpoints
│   │   ├── bookmarks.js            # /bookmarks endpoints
│   │   ├── documents.js            # /documents endpoints
│   │   └── profile.js              # /profile endpoints
│   ├── utils/
│   │   └── TokenManager.js         # JWT token generator & verifier
│   ├── validators/
│   │   └── schemas.js              # Joi validation schemas
│   └── server.js                   # Entry point aplikasi
├── ERD-OpenJob-versi-1.png         # Entity Relationship Diagram
├── .env                            # Environment variables (tidak di-commit)
├── .gitignore
├── package.json
└── README.md
```

## ✅ Prasyarat

- **Node.js** v22 LTS atau lebih baru
- **PostgreSQL** v14 atau lebih baru
- **npm** v9 atau lebih baru

## 🚀 Instalasi

1. Clone repository:
```bash
git clone https://github.com/wahyualfrq/OpenJob-RESTful-API-V2-Test-Dicoding.git
cd OpenJob-RESTful-API-V2-Test-Dicoding
```

2. Install dependencies:
```bash
npm install
```

## ⚙ Konfigurasi Environment

Buat file `.env` di root proyek dengan variabel berikut:

```env
HOST=localhost
PORT=3000

PGUSER=postgres
PGPASSWORD=your_password
PGDATABASE=openjob
PGHOST=localhost
PGPORT=5432

ACCESS_TOKEN_KEY=your_access_token_secret_key
REFRESH_TOKEN_KEY=your_refresh_token_secret_key
```

## ▶ Menjalankan Aplikasi

Buat database PostgreSQL terlebih dahulu:
```sql
CREATE DATABASE openjob;
```

Jalankan migrasi database:
```bash
npm run migrate:up
```

Jalankan server dalam mode development:
```bash
npm run start:dev
```

Server akan berjalan di `http://localhost:3000`.

## 🗄 Database Migrations

| Perintah | Keterangan |
|---|---|
| `npm run migrate:up` | Menjalankan semua migrasi |
| `npm run migrate:down` | Rollback migrasi terakhir |

Tabel yang dibuat melalui migrasi:

| Tabel | Keterangan |
|---|---|
| `users` | Data pengguna (email bersifat UNIQUE) |
| `authentications` | Penyimpanan refresh token |
| `companies` | Data perusahaan |
| `categories` | Kategori pekerjaan |
| `jobs` | Data lowongan kerja (FK → companies, categories) |
| `applications` | Lamaran kerja (FK → users, jobs) |
| `bookmarks` | Pekerjaan yang disimpan (FK → users, jobs) |
| `documents` | Dokumen yang diunggah (FK → users) |

## 📊 ERD (Entity Relationship Diagram)

![ERD OpenJob versi 1](ERD-OpenJob-versi-1.png)

## 📡 API Endpoints

### Public Endpoints (Tanpa Autentikasi)

#### Users
| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/users` | Registrasi pengguna baru |
| GET | `/users/:id` | Mendapatkan profil pengguna berdasarkan ID |

#### Companies
| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/companies` | Mendapatkan daftar semua perusahaan |
| GET | `/companies/:id` | Mendapatkan detail perusahaan |

#### Categories
| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/categories` | Mendapatkan daftar semua kategori |
| GET | `/categories/:id` | Mendapatkan detail kategori |

#### Jobs
| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/jobs` | Mendapatkan daftar semua pekerjaan |
| GET | `/jobs?title=keyword` | Mencari pekerjaan berdasarkan judul |
| GET | `/jobs?company-name=keyword` | Mencari pekerjaan berdasarkan nama perusahaan |
| GET | `/jobs/:id` | Mendapatkan detail pekerjaan |
| GET | `/jobs/company/:companyId` | Pekerjaan berdasarkan perusahaan |
| GET | `/jobs/category/:categoryId` | Pekerjaan berdasarkan kategori |

#### Authentications
| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/authentications` | Login (mendapatkan access & refresh token) |
| PUT | `/authentications` | Refresh access token |

#### Documents
| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/documents` | Mendapatkan daftar semua dokumen |
| GET | `/documents/:id` | Mendapatkan detail dokumen |

### Protected Endpoints (Memerlukan Autentikasi)

Header yang diperlukan: `Authorization: Bearer <access_token>`

#### Profile
| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/profile` | Mendapatkan profil pengguna yang sedang login |
| GET | `/profile/applications` | Mendapatkan daftar lamaran pengguna |
| GET | `/profile/bookmarks` | Mendapatkan daftar bookmark pengguna |

#### Companies
| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/companies` | Membuat perusahaan baru |
| PUT | `/companies/:id` | Memperbarui data perusahaan |
| DELETE | `/companies/:id` | Menghapus perusahaan |

#### Categories
| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/categories` | Membuat kategori baru |
| PUT | `/categories/:id` | Memperbarui kategori |
| DELETE | `/categories/:id` | Menghapus kategori |

#### Jobs
| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/jobs` | Membuat lowongan pekerjaan baru |
| PUT | `/jobs/:id` | Memperbarui lowongan pekerjaan |
| DELETE | `/jobs/:id` | Menghapus lowongan pekerjaan |

#### Applications
| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/applications` | Melamar pekerjaan |
| GET | `/applications` | Mendapatkan semua lamaran |
| GET | `/applications/:id` | Mendapatkan detail lamaran |
| GET | `/applications/user/:userId` | Lamaran berdasarkan pengguna |
| GET | `/applications/job/:jobId` | Lamaran berdasarkan pekerjaan |
| PUT | `/applications/:id` | Memperbarui status lamaran |
| DELETE | `/applications/:id` | Menghapus lamaran |

#### Bookmarks
| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/jobs/:jobId/bookmark` | Menyimpan pekerjaan ke bookmark |
| GET | `/jobs/:jobId/bookmark/:id` | Mendapatkan detail bookmark |
| DELETE | `/jobs/:jobId/bookmark` | Menghapus bookmark |
| GET | `/bookmarks` | Mendapatkan semua bookmark pengguna |

#### Documents
| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/documents` | Mengunggah dokumen (multipart/form-data, field: `document`) |
| DELETE | `/documents/:id` | Menghapus dokumen |

#### Authentications
| Method | Endpoint | Keterangan |
|---|---|---|
| DELETE | `/authentications` | Logout (menghapus refresh token) |

## 🔐 Autentikasi

API menggunakan **JWT (JSON Web Token)** untuk autentikasi:

- **Access Token**: Berlaku selama **3 jam**, digunakan untuk mengakses protected endpoints
- **Refresh Token**: Disimpan di database, digunakan untuk mendapatkan access token baru
- Secret key dikonfigurasi melalui environment variable `ACCESS_TOKEN_KEY` dan `REFRESH_TOKEN_KEY`

### Alur Autentikasi:

1. **Registrasi**: `POST /users` dengan body `{ name, email, password, role }`
2. **Login**: `POST /authentications` dengan body `{ email, password }` → mendapatkan `accessToken` dan `refreshToken`
3. **Akses Protected Route**: Sertakan header `Authorization: Bearer <accessToken>`
4. **Refresh Token**: `PUT /authentications` dengan body `{ refreshToken }` → mendapatkan `accessToken` baru
5. **Logout**: `DELETE /authentications` dengan body `{ refreshToken }`

## 🧪 Pengujian dengan Postman

1. Import file `[271] OpenJob API Test V1.postman_collection.json` ke Postman
2. Import file `OpenJob API.postman_environment.json` sebagai environment
3. Pastikan server berjalan di `http://localhost:3000`
4. Jalankan collection runner untuk menguji semua endpoint

## 📝 Data Validation

Validasi data menggunakan **Joi** melalui middleware. Berikut aturan validasi:

| Field | Aturan |
|---|---|
| User name | String, wajib |
| User email | String, format email valid, wajib, unique |
| User password | String, minimal 6 karakter, wajib |
| Company name | String, wajib |
| Company location | String, wajib |
| Category name | String, minimal 1 karakter, wajib |
| Job title | String, wajib |
| Job company_id | String, wajib, harus valid |
| Login email | String, format email valid, wajib |
| Login password | String, wajib |
| Refresh token | String, wajib |

## ? Fitur Versi 2
- **Upload Dokumen**: Validasi PDF & Maksimal 5MB menggunakan Multer.
- **Caching**: Implementasi Redis untuk caching endpoint detail selama 1 jam.
- **Message Broker**: Integrasi RabbitMQ & Nodemailer untuk pengiriman notifikasi lamaran via email secara asinkronus.

