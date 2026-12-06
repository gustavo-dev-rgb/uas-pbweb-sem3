const Joi = require("joi");

// Tanggal hari ini menurut jam server, format YYYY-MM-DD
const todayLocal = () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

// Aturan deadline: harus berformat YYYY-MM-DD, tanggalnya nyata, dan tidak boleh sebelum hari ini
const deadlineRule = Joi.string()
  .custom((value, helpers) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value))
      return helpers.error("deadline.format");
    const parsed = new Date(`${value}T00:00:00Z`);
    if (
      Number.isNaN(parsed.getTime()) ||
      parsed.toISOString().slice(0, 10) !== value
    ) {
      return helpers.error("deadline.invalid");
    }
    if (value < todayLocal()) return helpers.error("deadline.past");
    return value;
  })
  .messages({
    "deadline.format": "{{#label}} harus berformat YYYY-MM-DD",
    "deadline.invalid": "{{#label}} bukan tanggal yang valid",
    "deadline.past": "{{#label}} tidak boleh sebelum hari ini",
  })
  .required();

const createTaskSchema = Joi.object({
  title: Joi.string().trim().max(150).required(),
  description: Joi.string().trim().max(1000).allow("", null),
  deadline: deadlineRule,
  assignee_id: Joi.number().integer().positive().required(),
});

const updateStatusSchema = Joi.object({
  status: Joi.string().valid("in_progress", "done").required(),
  from: Joi.string().valid("dashboard", "task").default("task"),
});

const createCommentSchema = Joi.object({
  content: Joi.string().trim().min(1).max(1000).required(),
});

module.exports = { createTaskSchema, updateStatusSchema, createCommentSchema };
