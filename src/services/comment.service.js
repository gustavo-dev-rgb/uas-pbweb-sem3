const pool = require("../config/db");
const TaskService = require("./task.service");

class CommentService {
  async getCommentsByTask(taskId) {
    const sql = `
            SELECT c.id, c.content, c.created_at, u.name AS author_name, u.role AS author_role
            FROM comments c
            JOIN users u ON c.user_id = u.id
            WHERE c.task_id = ?
            ORDER BY c.created_at ASC, c.id ASC
        `;
    const [rows] = await pool.execute(sql, [taskId]);
    return rows;
  }

  async addComment(taskId, user, content) {
    const task = await TaskService.getTaskById(taskId);
    TaskService.ensureAccess(task, user);

    const sql =
      "INSERT INTO comments (task_id, user_id, content) VALUES (?, ?, ?)";
    const [result] = await pool.execute(sql, [taskId, user.id, content]);
    return result.insertId;
  }
}

module.exports = new CommentService();
