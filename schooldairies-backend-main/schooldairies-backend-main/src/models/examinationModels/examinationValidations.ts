import Joi from "joi";
import { EXAM_TYPE, EVALUATION_MODE, EXAM_STATUS } from "../../../lib/enums/examination.enums";

const objectIdPattern = /^[0-9a-fA-F]{24}$/;

const examSubjectScheduleValidation = Joi.object({
  subjectCode: Joi.string().trim().required(),
  subjectName: Joi.string().trim().required(),
  examDate: Joi.date().required(),
  startTime: Joi.string().trim().required(),
  endTime: Joi.string().trim().required(),
  durationMinutes: Joi.number().integer().min(1).required(),
  maxMarks: Joi.number().min(0).required(),
  passingMarks: Joi.number().min(0).max(Joi.ref("maxMarks")).required(),
  room: Joi.string().trim().optional(),
  invigilatorId: Joi.string().regex(objectIdPattern).optional(),
  invigilatorName: Joi.string().trim().optional(),
  teacherId: Joi.string().regex(objectIdPattern).required(),
  teacherName: Joi.string().trim().optional(),
});

export const createExaminationValidation = Joi.object({
  examName: Joi.string().trim().required(),
  examType: Joi.string().valid(...Object.values(EXAM_TYPE)).required(),
  course: Joi.string().regex(objectIdPattern).required(),
  courseName: Joi.string().trim().required(),
  className: Joi.string().trim().optional(),
  section: Joi.string().trim().optional(),
  semester: Joi.number().integer().min(1).optional(),
  academicYear: Joi.string().trim().required(),
  evaluationMode: Joi.string().valid(...Object.values(EVALUATION_MODE)).default(EVALUATION_MODE.MARKS),
  examSubjects: Joi.array().items(examSubjectScheduleValidation).default([]),
  status: Joi.string().valid(...Object.values(EXAM_STATUS)).default(EXAM_STATUS.SCHEDULED),
  remarks: Joi.string().trim().optional().allow("", null),
});

export const updateExaminationValidation = Joi.object({
  examName: Joi.string().trim().optional(),
  examType: Joi.string().valid(...Object.values(EXAM_TYPE)).optional(),
  course: Joi.string().regex(objectIdPattern).optional(),
  courseName: Joi.string().trim().optional(),
  className: Joi.string().trim().optional(),
  section: Joi.string().trim().optional(),
  semester: Joi.number().integer().min(1).optional(),
  academicYear: Joi.string().trim().optional(),
  evaluationMode: Joi.string().valid(...Object.values(EVALUATION_MODE)).optional(),
  examSubjects: Joi.array().items(examSubjectScheduleValidation).optional(),
  status: Joi.string().valid(...Object.values(EXAM_STATUS)).optional(),
  remarks: Joi.string().trim().optional().allow("", null),
  resultDeclared: Joi.boolean().optional(),
}).min(1);
