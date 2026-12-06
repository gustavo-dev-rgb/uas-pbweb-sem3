const pool = require("../config/db");
const bcrypt = require("bcrypt");

class AuthService {
  async register(name, email, password) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const sql =
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)";
    const [result] = await pool.execute(sql, [
      name,
      email,
      hashedPassword,
      "member",
    ]);
    return result.insertId;
  }

  async findUserByEmail(email) {
    const [rows] = await pool.execute("SELECT * FROM users WHERE email = ?", [
      email,
    ]);
    return rows[0];
  }

  // Untuk pilihan penanggung jawab (PIC) di form tugas
  async findAllMembers() {
    const [rows] = await pool.execute(
      "SELECT id, name, email FROM users WHERE role = 'member' ORDER BY name",
    );
    return rows;
  }
}

module.exports = new AuthService();
