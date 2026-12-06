const pool = require("../config/db");
const AppError = require("../utils/app-error.util");

// Urutan status yang sah: todo -> in_progress -> done
const NEXT_STATUS = { todo: "in_progress", in_progress: "done" };

// Kerangka query tugas (konstanta tanpa input pengguna; semua nilai dari pengguna lewat tanda ?)
const TASK_SELECT = `
    SELECT t.id, t.project_id, t.title, t.description,
           DATE_FORMAT(t.deadline, '%Y-%m-%d') AS deadline,
           t.status, t.assignee_id,
           p.name AS project_name,
           u.name AS assignee_name,
           (t.deadline < CURDATE() AND t.status <> 'done') AS is_overdue,
           (SELECT COUNT(*) FROM comments c WHERE c.task_id = t.id) AS comment_count
    FROM tasks t
    JOIN projects p ON t.project_id = p.id
    LEFT JOIN users u ON t.assignee_id = u.id
`;

class TaskService {
  async createTask(projectId, { title, description, deadline, assignee_id }) {
    const [projects] = await pool.execute(
      "SELECT id FROM projects WHERE id = ?",
      [projectId],
    );
    if (!projects[0]) throw new AppError("Proyek tidak ditemukan", 404);

    const [members] = await pool.execute(
      "SELECT id FROM users WHERE id = ? AND role = 'member'",
      [assignee_id],
    );
    if (!members[0]) {
      throw new AppError(
        "Penanggung jawab harus berupa anggota tim yang terdaftar",
        400,
      );
    }

    const sql =
      "INSERT INTO tasks (project_id, title, description, deadline, assignee_id) VALUES (?, ?, ?, ?, ?)";
    const [result] = await pool.execute(sql, [
      projectId,
      title,
      description || null,
      deadline,
      assignee_id,
    ]);
    return result.insertId;
  }

  async getTasksByProject(projectId) {
    const sql = `${TASK_SELECT} WHERE t.project_id = ? ORDER BY t.deadline ASC, t.id ASC`;
    const [rows] = await pool.execute(sql, [projectId]);
    return rows;
  }

  async getTasksByAssignee(userId) {
    const sql = `${TASK_SELECT} WHERE t.assignee_id = ? ORDER BY t.deadline ASC, t.id ASC`;
    const [rows] = await pool.execute(sql, [userId]);
    return rows;
  }

  async getTaskById(id) {
    const [rows] = await pool.execute(`${TASK_SELECT} WHERE t.id = ?`, [id]);
    if (!rows[0]) throw new AppError("Tugas tidak ditemukan", 404);
    return rows[0];
  }

  // PM boleh mengakses semua tugas, anggota hanya tugas miliknya
  ensureAccess(task, user) {
    if (user.role === "pm") return;
    if (task.assignee_id !== user.id) {
      throw new AppError(
        "Anda hanya dapat mengakses tugas yang ditugaskan kepada Anda",
        403,
      );
    }
  }

  // Anggota mengubah status tugasnya sendiri, hanya boleh maju satu langkah
  async updateStatus(taskId, user, newStatus) {
    const task = await this.getTaskById(taskId);

    if (task.assignee_id !== user.id) {
      throw new AppError(
        "Anda hanya dapat mengubah status tugas yang ditugaskan kepada Anda",
        403,
      );
    }
    if (NEXT_STATUS[task.status] !== newStatus) {
      throw new AppError(
        `Status tidak dapat diubah dari "${task.status}" ke "${newStatus}". Urutan yang benar: todo → in_progress → done`,
        400,
      );
    }

    // Syarat "AND status = ?" mencegah dua klik bersamaan melompati urutan
    const [result] = await pool.execute(
      "UPDATE tasks SET status = ? WHERE id = ? AND status = ?",
      [newStatus, taskId, task.status],
    );
    if (result.affectedRows === 0) {
      throw new AppError(
        "Status tugas baru saja berubah, muat ulang halaman",
        409,
      );
    }
  }
}

module.exports = new TaskService();
