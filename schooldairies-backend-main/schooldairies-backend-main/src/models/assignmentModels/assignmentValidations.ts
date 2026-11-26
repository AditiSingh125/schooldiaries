import Joi from "joi";
import { ASSIGNMENT_TYPE, ASSIGNMENT_STATUS, SUBMISSION_MODE } from "../../../lib/enums/assignment.enums";

const attachmentSchema = Joi.object({
  fileName: Joi.string().trim().required(),
  fileUrl: Joi.string().trim().required(),
  fileType: Joi.string().trim().optional(),
});

export const createAssignmentValidation = Joi.object({
  title: Joi.string().trim().required(),
  description: Joi.string().trim().required(),
  remarks: Joi.string().trim().optional().allow(""),
  course: Joi.string().trim().required(),
  courseName: Joi.string().trim().required(),
  subjectCode: Joi.string().trim().required(),
  subjectName: Joi.string().trim().required(),
  className: Joi.string().trim().optional().allow(""),
  section: Joi.string().trim().optional().allow(""),
  semester: Joi.number().min(1).optional(),
  academicYear: Joi.string().trim().required(),
  assignmentType: Joi.string().valid(...Object.values(ASSIGNMENT_TYPE)).required(),
  submissionMode: Joi.string().valid(...Object.values(SUBMISSION_MODE)).optional(),
  maxMarks: Joi.number().min(0).required(),
  passingMarks: Joi.number().min(0).optional(),
  assignedDate: Joi.date().iso().required(),
  dueDate: Joi.date().iso().required(),
  allowLateSubmission: Joi.boolean().optional(),
  lateSubmissionPenaltyPercent: Joi.number().min(0).max(100).optional(),
  status: Joi.string().valid(...Object.values(ASSIGNMENT_STATUS)).optional(),
  attachments: Joi.array().items(attachmentSchema).optional(),
  // Submission configuration
  instructions: Joi.string().trim().optional().allow(""),
  allowTextAnswer: Joi.boolean().optional(),
  allowLinkSubmission: Joi.boolean().optional(),
  allowedFileTypes: Joi.array().items(Joi.string().trim()).optional(),
  maxFileSizeMB: Joi.number().min(1).max(500).optional(),
});

export const updateAssignmentValidation = Joi.object({
  title: Joi.string().trim().optional(),
  description: Joi.string().trim().optional(),
  remarks: Joi.string().trim().optional().allow(""),
  className: Joi.string().trim().optional().allow(""),
  section: Joi.string().trim().optional().allow(""),
  semester: Joi.number().min(1).optional(),
  academicYear: Joi.string().trim().optional(),
  assignmentType: Joi.string().valid(...Object.values(ASSIGNMENT_TYPE)).optional(),
  submissionMode: Joi.string().valid(...Object.values(SUBMISSION_MODE)).optional(),
  maxMarks: Joi.number().min(0).optional(),
  passingMarks: Joi.number().min(0).optional(),
  assignedDate: Joi.date().iso().optional(),
  dueDate: Joi.date().iso().optional(),
  allowLateSubmission: Joi.boolean().optional(),
  lateSubmissionPenaltyPercent: Joi.number().min(0).max(100).optional(),
  status: Joi.string().valid(...Object.values(ASSIGNMENT_STATUS)).optional(),
  attachments: Joi.array().items(attachmentSchema).optional(),
  // Submission configuration
  instructions: Joi.string().trim().optional().allow(""),
  allowTextAnswer: Joi.boolean().optional(),
  allowLinkSubmission: Joi.boolean().optional(),
  allowedFileTypes: Joi.array().items(Joi.string().trim()).optional(),
  maxFileSizeMB: Joi.number().min(1).max(500).optional(),
});

export const submitAssignmentValidation = Joi.object({
  textAnswer: Joi.string().trim().optional().allow(""),
  submissionLink: Joi.string().trim().optional().allow(""),
  attachments: Joi.array().items(attachmentSchema).optional(),
});

export const gradeSubmissionValidation = Joi.object({
  marksObtained: Joi.number().min(0).required(),
  feedback: Joi.string().trim().optional().allow(""),
  remarks: Joi.string().trim().optional().allow(""),
  resubmissionAllowed: Joi.boolean().optional(),
  studentId: Joi.string().trim().optional(),
  assignmentId: Joi.string().trim().optional(),
});

export const overrideValidation = Joi.object({
  studentIds: Joi.array().items(Joi.string().trim().required()).optional(),
  action: Joi.string().valid("lock", "unlock", "extend").required(),
  extendedDueDate: Joi.date().iso().when("action", {
    is: "extend",
    then: Joi.required(),
    otherwise: Joi.optional(),
  }),
});
