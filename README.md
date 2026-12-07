# Mini Trello — UAS Pemrograman Web (Soal 2)

Sistem Manajemen Tugas & Proyek Tim sederhana. Dua peran: **PM** (membuat proyek dan
tugas, menunjuk PIC) dan **Anggota** (mengerjakan tugas miliknya, berkomentar).

## Stack

Node.js, Express, MySQL (`mysql2/promise` + connection pool), EJS + Bootstrap,
`bcrypt`, `express-session`, Joi.

## Cara menjalankan

1. Pastikan MySQL menyala (XAMPP: `sudo /opt/lampp/lampp startmysql`).
2. `npm install`
3. Salin `.env.example` menjadi `.env`, lalu sesuaikan `DB_PASSWORD` kalau MySQL-mu
   pakai password.
4. `node migrate.js` — membuat database, 4 tabel, dan 3 akun contoh.
5. `node server.js` — buka `http://localhost:3000`.

## Akun contoh (dibuat otomatis oleh migrate.js)

| Peran   | Email               | Password  |
| ------- | ------------------- | --------- |
| PM      | pm@minitrello.com   | pm123456  |
| Anggota | sari@minitrello.com | member123 |
| Anggota | dito@minitrello.com | member123 |

Catatan: `node migrate.js` menghapus semua data dan membuat ulang dari nol. Jangan
dijalankan kalau ada data yang ingin dipertahankan.

## Struktur proyek

```
src/
  config/db.js        — koneksi MySQL (connection pool)
  routes/              — pemetaan URL ke controller + middleware
  controllers/          — menerima request, panggil service, pilih respons
  services/             — semua query SQL dan aturan bisnis (status, kepemilikan)
  middlewares/          — auth, RBAC, validasi, error handler
  schemas/              — validasi Joi per endpoint
  utils/                — AppError, helper HTTP
views/                  — template EJS (login, dashboard, project, task)
migrate.js              — membuat skema + akun contoh
server.js               — entry point
```

## Skema database

- `users` (id, name, email UNIQUE, password [hash bcrypt], role ENUM pm/member)
- `projects` (id, name, description, created_by → users, **ON DELETE CASCADE**)
- `tasks` (id, project_id → projects **CASCADE**, title, description, deadline,
  status ENUM todo/in_progress/done, assignee_id → users **ON DELETE SET NULL**)
- `comments` (id, task_id → tasks **CASCADE**, user_id → users **CASCADE**, content)

## Aturan langkah proses

- Status tugas hanya boleh maju satu langkah: `todo → in_progress → done`.
- Anggota hanya bisa melihat/mengubah tugas yang ditugaskan kepadanya (dicek di
  `task.service.js`, fungsi `ensureAccess` dan `updateStatus`).
- Registrasi selalu membuat akun `member`; field `role` dari klien ditolak Joi.
- Semua query memakai parameterized query (`?`), tidak ada penyambungan string SQL.

