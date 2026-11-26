import Joi from "joi";

export const createExamTypeValidation = Joi.array().items(
  Joi.object({
    key: Joi.string().trim().required(), // e.g. Assignment 1
    value: Joi.number().min(1).required(), // Max marks
    minMarks: Joi.number().min(0).required(), // Passing marks
  })
);

export const updateExamTypeValidation = Joi.object({
  data: Joi.array().items(
    Joi.object({
      key: Joi.string().trim().required(),
      value: Joi.number().min(1).required(),
      minMarks: Joi.number().min(0).required(),
    })
  ).required(),
});
