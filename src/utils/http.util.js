const AppError = require("./app-error.util");

// true jika yang meminta adalah browser, false jika Postman atau klien API
const wantsHtml = (req) => req.accepts(["json", "html"]) === "html";

// Memastikan ID dari URL adalah bilangan bulat positif
const parseId = (raw) => {
  const id = Number(raw);
  if (!/^[1-9][0-9]*$/.test(String(raw)) || !Number.isSafeInteger(id)) {
    throw new AppError("ID harus berupa bilangan bulat positif", 400);
  }
  return id;
};

module.exports = { wantsHtml, parseId };
