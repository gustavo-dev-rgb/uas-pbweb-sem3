const mysql = require("mysql2/promise");
const bcrypt = require("bcrypt");
require("dotenv").config();

async function runMigration() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });

  console.log("🔄 Memulai proses migrasi...");

  // 1. BUAT DATABASE
  await connection.query(
    `CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`,
  );
  await connection.changeUser({ database: process.env.DB_NAME });
  console.log(`✅ Database "${process.env.DB_NAME}" siap.`);

  // 2. HAPUS TABEL LAMA (anak dulu, baru induk)
  await connection.query("DROP TABLE IF EXISTS comments");
  await connection.query("DROP TABLE IF EXISTS tasks");
  await connection.query("DROP TABLE IF EXISTS projects");
  await connection.query("DROP TABLE IF EXISTS users");
  console.log("🗑️ Tabel lama dibersihkan.");

  // 3. TABEL USERS
  await connection.query(`
        CREATE TABLE users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(100) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            role ENUM('pm', 'member') NOT NULL DEFAULT 'member'
        );
    `);
  console.log('✅ Tabel "users" berhasil dibuat.');

  // 4. TABEL PROJECTS
  await connection.query(`
        CREATE TABLE projects (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            description TEXT,
            created_by INT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
        );
    `);
  console.log('✅ Tabel "projects" berhasil dibuat.');

  // 5. TABEL TASKS
  await connection.query(`
        CREATE TABLE tasks (
            id INT AUTO_INCREMENT PRIMARY KEY,
            project_id INT NOT NULL,
            title VARCHAR(150) NOT NULL,
            description TEXT,
            deadline DATE NOT NULL,
            status ENUM('todo', 'in_progress', 'done') NOT NULL DEFAULT 'todo',
            assignee_id INT NULL,
            FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
            FOREIGN KEY (assignee_id) REFERENCES users(id) ON DELETE SET NULL
        );
    `);
  console.log(
    '✅ Tabel "tasks" berhasil dibuat (CASCADE ke projects, SET NULL ke users).',
  );

  // 6. TABEL COMMENTS
  await connection.query(`
        CREATE TABLE comments (
            id INT AUTO_INCREMENT PRIMARY KEY,
            task_id INT NOT NULL,
            user_id INT NOT NULL,
            content TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
    `);
  console.log('✅ Tabel "comments" berhasil dibuat.');

  // 7. AKUN CONTOH (password disimpan sebagai hash bcrypt)
  const seedUsers = [
    ["Project Manager", "pm@minitrello.com", "pm123456", "pm"],
    ["Sari", "sari@minitrello.com", "member123", "member"],
    ["Dito", "dito@minitrello.com", "member123", "member"],
  ];
  for (const [name, email, plainPassword, role] of seedUsers) {
    const hashed = await bcrypt.hash(plainPassword, 10);
    await connection.query(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [name, email, hashed, role],
    );
  }
  console.log(
    "👑 Akun contoh dibuat: pm@minitrello.com / pm123456 (PM), sari@ dan dito@minitrello.com / member123 (anggota).",
  );

  await connection.end();
  console.log("🏁 Migrasi Selesai.");
}

runMigration().catch((err) => {
  console.error("❌ Migrasi Gagal:", err);
  process.exit(1);
});
