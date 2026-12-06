const TaskService = require("../services/task.service");
const CommentService = require("../services/comment.service");
const { wantsHtml, parseId } = require("../utils/http.util");

class TaskController {
  async createTask(req, res, next) {
    try {
      const projectId = parseId(req.params.projectId);
      const id = await TaskService.createTask(projectId, req.body);
      if (wantsHtml(req)) return res.redirect(`/projects/${projectId}`);
      res.status(201).json({ status: "success", data: { id } });
    } catch (error) {
      next(error);
    }
  }

  async renderTask(req, res, next) {
    try {
      const id = parseId(req.params.id);
      const user = req.session.user;
      const task = await TaskService.getTaskById(id);
      TaskService.ensureAccess(task, user);
      const comments = await CommentService.getCommentsByTask(id);
      res.render("task", { user, task, comments });
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req, res, next) {
    try {
      const id = parseId(req.params.id);
      const { status, from } = req.body;
      await TaskService.updateStatus(id, req.session.user, status);
      if (wantsHtml(req))
        return res.redirect(
          from === "dashboard" ? "/dashboard" : `/tasks/${id}`,
        );
      res.json({
        status: "success",
        message: `Status tugas diperbarui menjadi ${status}`,
      });
    } catch (error) {
      next(error);
    }
  }

  async addComment(req, res, next) {
    try {
      const id = parseId(req.params.id);
      await CommentService.addComment(id, req.session.user, req.body.content);
      if (wantsHtml(req)) return res.redirect(`/tasks/${id}`);
      res
        .status(201)
        .json({ status: "success", message: "Komentar berhasil ditambahkan" });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TaskController();
