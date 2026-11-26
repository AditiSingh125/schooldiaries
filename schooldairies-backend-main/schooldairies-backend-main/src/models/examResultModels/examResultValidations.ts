import Joi from "joi";
import { RESULT_STATUS } from "../../../lib/enums/examination.enums";

const objectIdPattern = /^[0-9a-fA-F]{24}$/;

const studentMarkEntryValidation = Joi.object({
  studentId: Joi.string().regex(objectIdPattern).required(),
  marksObtained: Joi.number().min(0).optional(),
  resultStatus: Joi.string().valid(...Object.values(RESULT_STATUS)).optional(),
  remarks: Joi.string().trim().optional().allow("", null),
});

export const enterMarksValidation = Joi.object({
  examinationId: Joi.string().regex(objectIdPattern).required(),
  subjectCode: Joi.string().trim().required(),
  marks: Joi.array().items(studentMarkEntryValidation).required().min(1),
});
