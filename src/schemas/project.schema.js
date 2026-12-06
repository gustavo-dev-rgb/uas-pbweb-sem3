const Joi = require("joi");

const createProjectSchema = Joi.object({
  name: Joi.string().trim().max(100).required(),
  description: Joi.string().trim().max(1000).allow("", null),
});

module.exports = { createProjectSchema };
