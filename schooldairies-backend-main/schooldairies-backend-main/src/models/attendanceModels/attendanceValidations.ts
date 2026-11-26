import Joi from "joi";

export const createAttendanceValidation = Joi.object({
  date: Joi.date().iso().required(),
  isPresentAll: Joi.boolean().optional(),
  attendanceData: Joi.array()
    .items(
      Joi.object({
        student: Joi.string().trim().required(), // Student ObjectId
        status: Joi.string().valid("Present", "Absent").required(),
      })
    )
    .optional(),
});

export const updateAttendanceValidation = Joi.object({
  status: Joi.string().valid("Present", "Absent").required(),
});
