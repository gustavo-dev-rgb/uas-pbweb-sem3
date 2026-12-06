const { Router } = require("express");
const TaskController = require("../controllers/task.controller");
const { validate } = require("../middlewares/validate.middleware");
const {
  isAuthenticated,
  authorizeRole,
} = require("../middlewares/auth.middleware");
const {
  createTaskSchema,
  updateStatusSchema,
  createCommentSchema,
} = require("../schemas/task.schema");

const router = Router();
const pmOnly = [isAuthenticated, authorizeRole("pm")];
const memberOnly = [isAuthenticated, authorizeRole("member")];

router.post(
  "/projects/:projectId/tasks",
  pmOnly,
  validate(createTaskSchema),
  TaskController.createTask,
);
router.get("/tasks/:id", isAuthenticated, TaskController.renderTask);
router.post(
  "/tasks/:id/status",
  memberOnly,
  validate(updateStatusSchema),
  TaskController.updateStatus,
);
router.patch(
  "/tasks/:id/status",
  memberOnly,
  validate(updateStatusSchema),
  TaskController.updateStatus,
);
router.post(
  "/tasks/:id/comments",
  isAuthenticated,
  validate(createCommentSchema),
  TaskController.addComment,
);

module.exports = router;
