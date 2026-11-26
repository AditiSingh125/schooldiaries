import Joi from "joi";
import { collegeValidationSchema } from "./collegeValidationSchema";
import { accountStatus } from "../../../lib/enums";

export const createCollegeAdminValidation = Joi.object({
  ...collegeValidationSchema,
  address: Joi.string().trim().optional(),
  collegeAddress: Joi.string().trim().optional(),
  contactNo: Joi.string().trim().optional(),
  collegeContactInfo: Joi.string().trim().optional(),
  adminUsername: Joi.string().trim().required(),
  adminEmail: Joi.string().trim().lowercase().email().required(),
  adminPassword: Joi.string().trim().min(6).optional(),
  adminPasswordConfirm: Joi.string().trim().optional(),
}).or("address", "collegeAddress").or("contactNo", "collegeContactInfo");

export const updateCollegeAdminValidation = Joi.object({
  accountId: Joi.string().trim().optional(),
  collegeId: Joi.string().trim().optional(),
  collegeCode: Joi.string().trim().optional(),
  collegeKey: Joi.string().trim().optional(),
  name: Joi.string().trim().optional(),
  email: Joi.string().trim().lowercase().email().optional(),
  phone: Joi.string().trim().optional(),
  alternatePhone: Joi.string().trim().optional().allow(""),
  designation: Joi.string().trim().optional(),
  profilePhoto: Joi.string().trim().optional().allow(""),
  status: Joi.string().valid(...Object.values(accountStatus)).optional(),
}).min(1);

export const forgetPasswordValidation = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),
});

export const resetPasswordValidation = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),
  otp: Joi.string().trim().required(),
  newPassword: Joi.string().trim().min(8).required(),
});
