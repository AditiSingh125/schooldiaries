import Joi from "joi";

export const createNoticeValidation = Joi.object({
  title: Joi.string().trim().required(),
  type: Joi.string().valid("event", "workshop", "conference", "series", "other").required(),
  date: Joi.date().iso().required(),
  location: Joi.string().trim().required(),
  description: Joi.string().trim().required(),
  courseName: Joi.string().trim().optional(),
});

export const updateNoticeValidation = Joi.object({
  title: Joi.string().trim().optional(),
  type: Joi.string().valid("event", "workshop", "conference", "series", "other").optional(),
  date: Joi.date().iso().optional(),
  location: Joi.string().trim().optional(),
  description: Joi.string().trim().optional(),
  courseName: Joi.string().trim().optional(),
}).min(1);
