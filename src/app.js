require("dotenv").config();
const path = require("path");
const express = require("express");
const session = require("express-session");

const authRoutes = require("./routes/auth.routes");
const projectRoutes = require("./routes/project.routes");
const taskRoutes = require("./routes/task.routes");

const { errorHandler } = require("./middlewares/error.middleware");
const AppError = require("./utils/app-error.util");

if (!process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET belum diisi di file .env");
}

const app = express();

// --- Template engine ---
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "..", "views"));

// --- Pembaca body: JSON (Postman) dan formulir HTML ---
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use((req, res, next) => {
  req.body = req.body || {};
  next();
});

// --- Session (status login disimpan di server, browser hanya memegang cookie) ---
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 * 2 },
  }),
);

// --- Rute ---
app.use(authRoutes);
app.use(projectRoutes);
app.use(taskRoutes);

// --- Rute yang tidak dikenal ---
app.use((req, res, next) => {
  next(new AppError(`Resource URL ${req.originalUrl} tidak ditemukan`, 404));
});

// --- Penangan error pusat (harus paling akhir) ---
app.use(errorHandler);

module.exports = app;
