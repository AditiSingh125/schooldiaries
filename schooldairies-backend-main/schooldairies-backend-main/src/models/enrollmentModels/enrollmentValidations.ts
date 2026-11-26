import Joi from "joi";

export const createEnrollmentValidation = Joi.object({
  student: Joi.string().trim().required(), // User ID
  subject: Joi.string().trim().required(), // Subject ID
  course: Joi.string().trim().required(), // Course ID
  section: Joi.string().trim().required(),
});

export const updateEnrollmentValidation = Joi.object({
  student: Joi.string().trim().optional(),
  subject: Joi.string().trim().optional(),
  course: Joi.string().trim().optional(),
  section: Joi.string().trim().optional(),
}).min(1);
