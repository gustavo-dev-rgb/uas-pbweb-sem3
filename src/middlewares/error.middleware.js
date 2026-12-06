module.exports = {
  errorHandler: (err, req, res, next) => {
    if (res.headersSent) return next(err);

    let statusCode = err.statusCode || 500;
    let message = err.message;

    if (err.code === "ER_DUP_ENTRY") {
      statusCode = 409;
      message = "Data sudah terdaftar (nilai unik duplikat).";
    } else if (err.code === "ER_NO_REFERENCED_ROW_2") {
      statusCode = 400;
      message =
        "Data referensi (misalnya proyek atau penanggung jawab) tidak ditemukan.";
    } else if (err.type === "entity.parse.failed") {
      statusCode = 400;
      message = "Format JSON tidak valid.";
    } else if (!err.isOperational && !err.expose) {
      console.error("💥 Error tak terduga:", err);
      statusCode = 500;
      message = "Terjadi kesalahan pada server.";
    }

    const status = `${statusCode}`.startsWith("4") ? "fail" : "error";

    // Browser menerima alert, sedangkan Postman atau klien API menerima JSON
    if (req.accepts(["json", "html"]) === "html") {
      const safeMessage = JSON.stringify(message).replace(/</g, "\\u003c");
      const after =
        req.method === "GET"
          ? "window.location.href='/dashboard'"
          : "window.history.back()";
      return res
        .status(statusCode)
        .send(`<script>alert(${safeMessage}); ${after};</script>`);
    }

    res.status(statusCode).json({ status, message });
  },
};
