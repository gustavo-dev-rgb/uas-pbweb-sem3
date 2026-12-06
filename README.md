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

## Aturan bisnis penting

- Status tugas hanya boleh maju satu langkah: `todo → in_progress → done`.
- Anggota hanya bisa melihat/mengubah tugas yang ditugaskan kepadanya (dicek di
  `task.service.js`, fungsi `ensureAccess` dan `updateStatus`).
- Registrasi selalu membuat akun `member`; field `role` dari klien ditolak Joi.
- Semua query memakai parameterized query (`?`), tidak ada penyambungan string SQL.

## Yang sudah selesai (coding)

- [x] Migrasi skema + seed akun contoh
- [x] Autentikasi (register, login dengan bcrypt, logout, session)
- [x] RBAC dua peran, dicek di middleware + service (bukan cuma UI)
- [x] Validasi Joi di semua endpoint yang menerima data
- [x] Error handler terpusat (JSON untuk API, alert untuk browser)
- [x] CRUD proyek dan tugas, komentar per tugas
- [x] Papan kanban (todo/in_progress/done) dengan progress bar per proyek
- [x] ON DELETE CASCADE dan SET NULL, sudah diuji manual

## Yang masih perlu dikerjakan (laporan / dokumentasi)

- [ ] ERD — screenshot dari DBeaver, tab Diagram pada database `mini_trello`
      (sudah ada di capture, tinggal disalin ke dokumen laporan)
- [ ] Use case diagram untuk 2 aktor (PM, Anggota)
- [ ] Narasi laporan: tujuan, rancangan sistem, pembagian kerja tim, kesimpulan
- [ ] Tabel pengujian (mengikuti format screenshot yang sudah dikumpulkan selama
      coding — ada 13 capture siap pakai, minta Yash untuk daftarnya)
- [ ] Siapkan slide/bahan untuk sesi wawancara (siapa yang jelaskan bagian mana)

## Belum diimplementasikan (di luar cakupan versi ini, sebut di laporan sebagai

batasan sistem bila ditanya)

- Tidak ada upload file/lampiran pada tugas
- Tidak ada notifikasi (email/in-app) saat tugas ditugaskan atau deadline dekat
- Tidak ada fitur edit/hapus komentar maupun edit tugas setelah dibuat
- Tidak ada drag-and-drop pada papan kanban (status diubah lewat tombol)
- Tidak ada halaman admin untuk menghapus/mengelola akun user (dilakukan manual
  lewat DBeaver bila diperlukan untuk demo SET NULL)
