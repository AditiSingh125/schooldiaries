import Joi from "joi";

export const createSubjectValidation = Joi.object({
  subjectCode: Joi.string().trim().required(),
  subjectName: Joi.string().trim().required(),
  semester: Joi.string().trim().required(),
  creditHours: Joi.number().integer().min(1).required(),
  description: Joi.string().trim().optional(),
  programme: Joi.string().trim().required(), // course ObjectId
});

export const updateSubjectValidation = Joi.object({
  subjectCode: Joi.string().trim().optional(),
  subjectName: Joi.string().trim().optional(),
  semester: Joi.string().trim().optional(),
  creditHours: Joi.number().integer().min(1).optional(),
  description: Joi.string().trim().optional(),
  programme: Joi.string().trim().optional(),
}).min(1);
