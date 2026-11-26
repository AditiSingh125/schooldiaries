import Joi from "joi";
import { ENTITY_TYPE } from "../../../lib/enums/admission.enums";
import {
  COURSE_LEVEL,
  COURSE_TYPE,
  COURSE_STATUS,
  DURATION_UNIT,
  FEE_FREQUENCY,
} from "../../../lib/enums/course.enum";

const objectIdPattern = /^[0-9a-fA-F]{24}$/;

const subjectValidation = Joi.object({
  name: Joi.string().trim().required(),
  code: Joi.string().trim().required(),
  credits: Joi.number().min(0).optional(),
  semester: Joi.number().integer().min(1).optional(),
  isElective: Joi.boolean().default(false),
});

const feeComponentValidation = Joi.object({
  name: Joi.string().trim().required(),
  amount: Joi.number().min(0).required(),
  frequency: Joi.string().valid(...Object.values(FEE_FREQUENCY)).optional(),
  semester: Joi.number().integer().min(1).optional(),
  isOptional: Joi.boolean().default(false),
  isRefundable: Joi.boolean().default(false),
  description: Joi.string().trim().optional().allow("", null),
});

const semesterFeeValidation = Joi.object({
  semester: Joi.number().integer().min(1).required(),
  feeComponents: Joi.array().items(feeComponentValidation).optional().default([]),
  totalFee: Joi.number().min(0).required(),
});

export const createCourseValidation = Joi.object({
  entityType: Joi.string().valid(...Object.values(ENTITY_TYPE)).optional(),
  entityId: Joi.string().regex(objectIdPattern).optional(),
  courseName: Joi.string().trim().required(),
  courseCode: Joi.string().trim().required(),
  shortName: Joi.string().trim().optional().allow("", null),
  department: Joi.string().trim().optional().allow("", null),
  level: Joi.string().valid(...Object.values(COURSE_LEVEL)).required(),
  courseType: Joi.string().valid(...Object.values(COURSE_TYPE)).optional(),
  duration: Joi.number().min(0).required(),
  durationUnit: Joi.string().valid(...Object.values(DURATION_UNIT)).required(),
  totalSemesters: Joi.number().integer().min(1).optional(),
  description: Joi.string().trim().optional().allow("", null),
  eligibilityCriteria: Joi.string().trim().optional().allow("", null),
  minimumPercentage: Joi.number().min(0).max(100).optional().allow(null),
  entranceExamRequired: Joi.boolean().optional(),
  entranceExamNames: Joi.array().items(Joi.string()).optional(),
  totalSeats: Joi.number().min(0).required(),
  availableSeats: Joi.number().min(0).required(),
  subjects: Joi.array().items(subjectValidation).optional(),
  feeComponents: Joi.array().items(feeComponentValidation).optional(),
  semesterWiseFee: Joi.array().items(semesterFeeValidation).optional(),
  totalCourseFee: Joi.number().min(0).optional(),
  affiliatedUniversity: Joi.string().trim().optional().allow("", null),
  approvedBy: Joi.array().items(Joi.string()).optional(),
  status: Joi.string().valid(...Object.values(COURSE_STATUS)).optional(),
  academicYear: Joi.string().trim().required(),
  hodName: Joi.string().trim().optional().allow("", null),
  hodContactNo: Joi.string().trim().optional().allow("", null),
  hodEmail: Joi.string().email().trim().optional().allow("", null),
});

export const updateCourseValidation = Joi.object({
  courseName: Joi.string().trim().optional(),
  courseCode: Joi.string().trim().optional(),
  shortName: Joi.string().trim().optional().allow("", null),
  department: Joi.string().trim().optional().allow("", null),
  level: Joi.string().valid(...Object.values(COURSE_LEVEL)).optional(),
  courseType: Joi.string().valid(...Object.values(COURSE_TYPE)).optional(),
  duration: Joi.number().min(0).optional(),
  durationUnit: Joi.string().valid(...Object.values(DURATION_UNIT)).optional(),
  totalSemesters: Joi.number().integer().min(1).optional(),
  description: Joi.string().trim().optional().allow("", null),
  eligibilityCriteria: Joi.string().trim().optional().allow("", null),
  minimumPercentage: Joi.number().min(0).max(100).optional().allow(null),
  entranceExamRequired: Joi.boolean().optional(),
  entranceExamNames: Joi.array().items(Joi.string()).optional(),
  totalSeats: Joi.number().min(0).optional(),
  availableSeats: Joi.number().min(0).optional(),
  subjects: Joi.array().items(subjectValidation).optional(),
  feeComponents: Joi.array().items(feeComponentValidation).optional(),
  semesterWiseFee: Joi.array().items(semesterFeeValidation).optional(),
  totalCourseFee: Joi.number().min(0).optional(),
  affiliatedUniversity: Joi.string().trim().optional().allow("", null),
  approvedBy: Joi.array().items(Joi.string()).optional(),
  status: Joi.string().valid(...Object.values(COURSE_STATUS)).optional(),
  academicYear: Joi.string().trim().optional(),
  hodName: Joi.string().trim().optional().allow("", null),
  hodContactNo: Joi.string().trim().optional().allow("", null),
  hodEmail: Joi.string().email().trim().optional().allow("", null),
}).min(1);
