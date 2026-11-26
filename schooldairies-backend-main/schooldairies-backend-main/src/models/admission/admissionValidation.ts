import Joi from "joi";
import {
  ADMISSION_TYPE,
  ADMISSION_STATUS,
  GENDER,
  CATEGORY,
  ENTITY_TYPE,
  DOCUMENT_TYPE,
  PAYMENT_STATUS,
} from "../../../lib/enums/admission.enums";

const objectIdPattern = /^[0-9a-fA-F]{24}$/;

const parentGuardianValidation = Joi.object({
  fatherName: Joi.string().required(),
  motherName: Joi.string().required(),
  guardianName: Joi.string().optional().allow("", null),
  guardianRelation: Joi.string().optional().allow("", null),
  contactNo: Joi.string().required(),
  alternateContactNo: Joi.string().optional().allow("", null),
  email: Joi.string().email().optional().allow("", null),
  occupation: Joi.string().optional().allow("", null),
  annualIncome: Joi.number().min(0).optional().allow(null),
});

const previousEducationValidation = Joi.object({
  institutionName: Joi.string().required(),
  board: Joi.string().optional().allow("", null),
  university: Joi.string().optional().allow("", null),
  yearOfPassing: Joi.number().integer().required(),
  percentage: Joi.number().min(0).max(100).optional().allow(null),
  grade: Joi.string().optional().allow("", null),
  rollNumber: Joi.string().optional().allow("", null),
});

const documentValidation = Joi.object({
  type: Joi.string().valid(...Object.values(DOCUMENT_TYPE)).required(),
  url: Joi.string().required(),
  verified: Joi.boolean().default(false),
  remarks: Joi.string().optional().allow("", null),
});

export const createAdmissionValidation = Joi.object({
  entityType: Joi.string().valid(...Object.values(ENTITY_TYPE)).optional(),
  entityId: Joi.string().regex(objectIdPattern).optional(),
  admissionType: Joi.string().valid(...Object.values(ADMISSION_TYPE)).required(),
  academicYear: Joi.string().required(),
  appliedFor: Joi.string().required(),
  studentName: Joi.string().required(),
  dob: Joi.date().required(),
  gender: Joi.string().valid(...Object.values(GENDER)).required(),
  bloodGroup: Joi.string().optional().allow("", null),
  nationality: Joi.string().required(),
  religion: Joi.string().optional().allow("", null),
  category: Joi.string().valid(...Object.values(CATEGORY)).required(),
  aadharNo: Joi.string().optional().allow("", null),
  photo: Joi.string().optional().allow("", null),
  parentGuardian: parentGuardianValidation.required(),
  address: Joi.string().required(),
  city: Joi.string().required(),
  state: Joi.string().required(),
  country: Joi.string().required(),
  pincode: Joi.string().required(),
  previousEducation: previousEducationValidation.optional(),
  documents: Joi.array().items(documentValidation).optional().default([]),
});

export const updateAdmissionValidation = Joi.object({
  admissionType: Joi.string().valid(...Object.values(ADMISSION_TYPE)).optional(),
  academicYear: Joi.string().optional(),
  appliedFor: Joi.string().optional(),
  studentName: Joi.string().optional(),
  dob: Joi.date().optional(),
  gender: Joi.string().valid(...Object.values(GENDER)).optional(),
  bloodGroup: Joi.string().optional().allow("", null),
  nationality: Joi.string().optional(),
  religion: Joi.string().optional().allow("", null),
  category: Joi.string().valid(...Object.values(CATEGORY)).optional(),
  aadharNo: Joi.string().optional().allow("", null),
  photo: Joi.string().optional().allow("", null),
  parentGuardian: Joi.object({
    fatherName: Joi.string().optional(),
    motherName: Joi.string().optional(),
    guardianName: Joi.string().optional().allow("", null),
    guardianRelation: Joi.string().optional().allow("", null),
    contactNo: Joi.string().optional(),
    alternateContactNo: Joi.string().optional().allow("", null),
    email: Joi.string().email().optional().allow("", null),
    occupation: Joi.string().optional().allow("", null),
    annualIncome: Joi.number().min(0).optional().allow(null),
  }).optional(),
  address: Joi.string().optional(),
  city: Joi.string().optional(),
  state: Joi.string().optional(),
  country: Joi.string().optional(),
  pincode: Joi.string().optional(),
  previousEducation: Joi.object({
    institutionName: Joi.string().optional(),
    board: Joi.string().optional().allow("", null),
    university: Joi.string().optional().allow("", null),
    yearOfPassing: Joi.number().integer().optional(),
    percentage: Joi.number().min(0).max(100).optional().allow(null),
    grade: Joi.string().optional().allow("", null),
    rollNumber: Joi.string().optional().allow("", null),
  }).optional(),
  documents: Joi.array().items(documentValidation).optional(),
});

export const reviewAdmissionValidation = Joi.object({
  admissionStatus: Joi.string().valid(...Object.values(ADMISSION_STATUS)).required(),
  interviewDate: Joi.date().optional(),
  interviewRemarks: Joi.string().optional().allow("", null),
  rejectionReason: Joi.string().optional().allow("", null),
  feeAmount: Joi.number().min(0).optional(),
  feePaid: Joi.number().min(0).optional(),
  paymentStatus: Joi.string().valid(...Object.values(PAYMENT_STATUS)).optional(),
  transactionId: Joi.string().optional().allow("", null),
  assignedRollNumber: Joi.string().optional().allow("", null),
  assignedSection: Joi.string().optional().allow("", null),
  assignedCourse: Joi.string().regex(objectIdPattern).optional().allow("", null),
  assignedSemester: Joi.number().integer().min(1).optional(),
});
