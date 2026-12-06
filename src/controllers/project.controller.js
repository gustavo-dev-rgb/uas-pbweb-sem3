const ProjectService = require("../services/project.service");
const TaskService = require("../services/task.service");
const AuthService = require("../services/auth.service");
const { wantsHtml, parseId } = require("../utils/http.util");

class ProjectController {
  // Satu URL, dua tampilan: PM melihat proyek, anggota melihat tugasnya
  async renderDashboard(req, res, next) {
    try {
      const user = req.session.user;
      if (user.role === "pm") {
        const projects = await ProjectService.getAllProjects();
        return res.render("dashboard", { user, projects, tasks: [] });
      }
      const tasks = await TaskService.getTasksByAssignee(user.id);
      res.render("dashboard", { user, projects: [], tasks });
    } catch (error) {
      next(error);
    }
  }

  async createProject(req, res, next) {
    try {
      const { name, description } = req.body;
      const id = await ProjectService.createProject(
        name,
        description,
        req.session.user.id,
      );
      if (wantsHtml(req)) return res.redirect(`/projects/${id}`);
      res.status(201).json({ status: "success", data: { id } });
    } catch (error) {
      next(error);
    }
  }

  async renderProject(req, res, next) {
    try {
      const id = parseId(req.params.id);
      const project = await ProjectService.getProjectById(id);
      const tasks = await TaskService.getTasksByProject(id);
      const members = await AuthService.findAllMembers();
      res.render("project", {
        user: req.session.user,
        project,
        tasks,
        members,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteProject(req, res, next) {
    try {
      const id = parseId(req.params.id);
      await ProjectService.deleteProject(id);
      if (wantsHtml(req)) return res.redirect("/dashboard");
      res.json({
        status: "success",
        message: "Proyek berhasil dihapus beserta tugas dan komentarnya",
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ProjectController();
