const AppError = require("../utils/app-error.util");
const { wantsHtml } = require("../utils/http.util");

module.exports = {
  // Penjaga 1: apakah sudah login?
  isAuthenticated: (req, res, next) => {
    if (req.session && req.session.user) return next();
    if (wantsHtml(req)) return res.redirect("/login");
    return next(new AppError("Anda harus login terlebih dahulu", 401));
  },

  // Penjaga 2: apakah perannya berhak? (menerima satu atau lebih peran)
  authorizeRole:
    (...allowedRoles) =>
    (req, res, next) => {
      const user = req.session && req.session.user;
      if (!user || !allowedRoles.includes(user.role)) {
        return next(
          new AppError(
            "Akses ditolak! Halaman atau aksi ini bukan untuk peran Anda.",
            403,
          ),
        );
      }
      next();
    },
};
