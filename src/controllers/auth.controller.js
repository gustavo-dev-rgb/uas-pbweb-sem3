const bcrypt = require("bcrypt");
const AuthService = require("../services/auth.service");
const AppError = require("../utils/app-error.util");
const { wantsHtml } = require("../utils/http.util");

class AuthController {
  renderLogin(req, res) {
    res.render("login", { error: null });
  }
  renderRegister(req, res) {
    res.render("register", { error: null });
  }

  async register(req, res, next) {
    try {
      const { name, email, password } = req.body;
      const id = await AuthService.register(name, email, password);
      if (wantsHtml(req)) return res.redirect("/login");
      res.status(201).json({ status: "success", data: { id } });
    } catch (error) {
      if (error.code === "ER_DUP_ENTRY" && wantsHtml(req)) {
        return res
          .status(409)
          .render("register", { error: "Email tersebut sudah terdaftar!" });
      }
      next(error);
    }
  }

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const user = await AuthService.findUserByEmail(email);
      const valid = user && (await bcrypt.compare(password, user.password));

      if (!valid) {
        if (wantsHtml(req)) {
          return res
            .status(401)
            .render("login", { error: "Kombinasi Email atau Password salah!" });
        }
        throw new AppError("Kombinasi Email atau Password salah!", 401);
      }

      // Sesi baru setiap login (mencegah session fixation)
      req.session.regenerate((err) => {
        if (err) return next(err);
        req.session.user = {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
        req.session.save((err2) => {
          if (err2) return next(err2);
          if (wantsHtml(req)) return res.redirect("/dashboard");
          res.json({ status: "success", data: { user: req.session.user } });
        });
      });
    } catch (error) {
      next(error);
    }
  }

  logout(req, res, next) {
    req.session.destroy((err) => {
      if (err) return next(err);
      res.clearCookie("connect.sid");
      if (wantsHtml(req)) return res.redirect("/login");
      res.json({ status: "success", message: "Berhasil logout" });
    });
  }
}

module.exports = new AuthController();
