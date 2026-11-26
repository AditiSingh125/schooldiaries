import Joi from "joi";

export const createTimetableSlotValidation = Joi.object({
  course: Joi.string().trim().required(), // Course ObjectId
  faculty: Joi.string().trim().optional(), // User ID or Faculty ID
  section: Joi.string().trim().required(),
  subject: Joi.string().trim().required(), // Subject ObjectId
  dayOfWeek: Joi.string()
    .valid("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday")
    .required(),
  time: Joi.string().trim().required(),
});

export const updateTimetableSlotValidation = Joi.object({
  course: Joi.string().trim().optional(),
  faculty: Joi.string().trim().optional(),
  section: Joi.string().trim().optional(),
  subject: Joi.string().trim().optional(),
  dayOfWeek: Joi.string()
    .valid("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday")
    .optional(),
  time: Joi.string().trim().optional(),
}).min(1);
