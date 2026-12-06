const { Router } = require("express");
const ProjectController = require("../controllers/project.controller");
const { validate } = require("../middlewares/validate.middleware");
const {
  isAuthenticated,
  authorizeRole,
} = require("../middlewares/auth.middleware");
const { createProjectSchema } = require("../schemas/project.schema");

const router = Router();
const pmOnly = [isAuthenticated, authorizeRole("pm")];

router.get("/dashboard", isAuthenticated, ProjectController.renderDashboard);
router.post(
  "/projects",
  pmOnly,
  validate(createProjectSchema),
  ProjectController.createProject,
);
router.get("/projects/:id", pmOnly, ProjectController.renderProject);
router.post("/projects/:id/delete", pmOnly, ProjectController.deleteProject);
router.delete("/projects/:id", pmOnly, ProjectController.deleteProject);

module.exports = router;
