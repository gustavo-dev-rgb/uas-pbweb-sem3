const { Router } = require("express");
const AuthController = require("../controllers/auth.controller");
const { validate } = require("../middlewares/validate.middleware");
const { registerSchema, loginSchema } = require("../schemas/auth.schema");

const router = Router();

const redirectIfLoggedIn = (req, res, next) =>
  req.session.user ? res.redirect("/dashboard") : next();

router.get("/", (req, res) => res.redirect("/dashboard"));
router.get("/login", redirectIfLoggedIn, AuthController.renderLogin);
router.get("/register", redirectIfLoggedIn, AuthController.renderRegister);
router.post("/register", validate(registerSchema), AuthController.register);
router.post("/login", validate(loginSchema), AuthController.login);
router.post("/logout", AuthController.logout);

module.exports = router;
