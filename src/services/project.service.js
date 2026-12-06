const pool = require("../config/db");
const AppError = require("../utils/app-error.util");

class ProjectService {
  async createProject(name, description, createdBy) {
    const sql =
      "INSERT INTO projects (name, description, created_by) VALUES (?, ?, ?)";
    const [result] = await pool.execute(sql, [
      name,
      description || null,
      createdBy,
    ]);
    return result.insertId;
  }

  // Daftar proyek beserta progres: jumlah tugas dan jumlah yang sudah selesai
  async getAllProjects() {
    const sql = `
            SELECT p.id, p.name, p.description, p.created_at, u.name AS creator_name,
                   COUNT(t.id) AS total_tasks,
                   COUNT(CASE WHEN t.status = 'done' THEN 1 END) AS done_tasks
            FROM projects p
            JOIN users u ON p.created_by = u.id
            LEFT JOIN tasks t ON t.project_id = p.id
            GROUP BY p.id, p.name, p.description, p.created_at, u.name
            ORDER BY p.created_at DESC, p.id DESC
        `;
    const [rows] = await pool.execute(sql);
    return rows;
  }

  async getProjectById(id) {
    const sql =
      "SELECT id, name, description, created_by, created_at FROM projects WHERE id = ?";
    const [rows] = await pool.execute(sql, [id]);
    if (!rows[0]) throw new AppError("Proyek tidak ditemukan", 404);
    return rows[0];
  }

  async deleteProject(id) {
    const [result] = await pool.execute("DELETE FROM projects WHERE id = ?", [
      id,
    ]);
    if (result.affectedRows === 0)
      throw new AppError("Proyek tidak ditemukan", 404);
  }
}

module.exports = new ProjectService();
