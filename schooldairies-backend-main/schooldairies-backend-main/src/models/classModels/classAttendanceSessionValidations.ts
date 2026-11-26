import Joi from "joi";
import { ATTENDANCE_SESSION_STATUS, ATTENDANCE_STATUS } from "../../../lib/enums/attendance.enums";

export const createAttendanceSessionValidation = Joi.object({
  classId: Joi.string().trim().required(),
  date: Joi.date().required(),
  startTime: Joi.string().trim().optional(),
  endTime: Joi.string().trim().optional(),
  sessionStatus: Joi.string().valid(...Object.values(ATTENDANCE_SESSION_STATUS)).optional(),
  remarks: Joi.string().trim().allow("").optional(),
  attendanceData: Joi.array().items(
    Joi.object({
      studentId: Joi.string().trim().required(),
      status: Joi.string().valid(...Object.values(ATTENDANCE_STATUS)).required(),
    })
  ).optional(),
});

export const updateAttendanceSessionValidation = Joi.object({
  sessionStatus: Joi.string().valid(...Object.values(ATTENDANCE_SESSION_STATUS)).optional(),
  isLocked: Joi.boolean().optional(),
  remarks: Joi.string().trim().allow("").optional(),
  attendanceData: Joi.array().items(
    Joi.object({
      studentId: Joi.string().trim().required(),
      status: Joi.string().valid(...Object.values(ATTENDANCE_STATUS)).required(),
    })
  ).optional(),
}).min(1);
