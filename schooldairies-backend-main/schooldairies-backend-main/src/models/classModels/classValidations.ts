import Joi from "joi";
import { CLASS_TYPE, RECURRENCE_TYPE, DAY_OF_WEEK } from "../../../lib/enums/class.enums";

export const createClassValidation = Joi.object({
  course: Joi.string().trim().required(),
  assignedTeacherId: Joi.string().trim().required(),
  academicYear: Joi.string().trim().required(),
  subject: Joi.string().trim().optional(),
  subjectCode: Joi.string().trim().optional(),
  subjectName: Joi.string().trim().optional(),
  className: Joi.string().trim().optional(),
  section: Joi.string().trim().optional(),
  semester: Joi.number().integer().min(1).max(8).optional(),
  classType: Joi.string().valid(...Object.values(CLASS_TYPE)).optional(),
  recurrenceType: Joi.string().valid(...Object.values(RECURRENCE_TYPE)).optional(),
  dayOfWeek: Joi.string().valid(...Object.values(DAY_OF_WEEK)).optional(),
  date: Joi.date().optional(),
  startTime: Joi.string().trim().required(),
  endTime: Joi.string().trim().required(),
  room: Joi.string().trim().optional(),
  building: Joi.string().trim().optional(),
  remarks: Joi.string().trim().optional(),
});

export const updateClassValidation = Joi.object({
  course: Joi.string().trim().optional(),
  assignedTeacherId: Joi.string().trim().optional(),
  academicYear: Joi.string().trim().optional(),
  subject: Joi.string().trim().optional(),
  subjectCode: Joi.string().trim().optional(),
  subjectName: Joi.string().trim().optional(),
  className: Joi.string().trim().optional(),
  section: Joi.string().trim().optional(),
  semester: Joi.number().integer().min(1).max(8).optional(),
  classType: Joi.string().valid(...Object.values(CLASS_TYPE)).optional(),
  recurrenceType: Joi.string().valid(...Object.values(RECURRENCE_TYPE)).optional(),
  dayOfWeek: Joi.string().valid(...Object.values(DAY_OF_WEEK)).optional(),
  date: Joi.date().optional(),
  startTime: Joi.string().trim().optional(),
  endTime: Joi.string().trim().optional(),
  room: Joi.string().trim().optional(),
  building: Joi.string().trim().optional(),
  remarks: Joi.string().trim().optional(),
}).min(1);
