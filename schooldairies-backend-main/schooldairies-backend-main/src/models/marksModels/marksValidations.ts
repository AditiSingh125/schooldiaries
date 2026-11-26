import Joi from "joi";

export const addOrUpdateMarksValidation = Joi.object({
  marks: Joi.array()
    .items(
      Joi.object({
        studentId: Joi.string().trim().required(), // Student Profile ID
        assignmentName: Joi.string().trim().required(),
        marksObtained: Joi.number().min(0).required(),
      })
    )
    .required(),
});

export const updateMarkAdminValidation = Joi.object({
  data: Joi.object({
    assignmentName: Joi.string().trim().required(),
    marks: Joi.number().min(0).required(), // marksObtained
  }).required(),
});
