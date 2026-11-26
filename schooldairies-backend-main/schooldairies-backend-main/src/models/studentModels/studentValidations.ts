import Joi from "joi";

const parentGuardianJoiSchema = Joi.object({
  fatherName: Joi.string().trim().required(),
  motherName: Joi.string().trim().required(),
  guardianName: Joi.string().trim().optional().allow(""),
  guardianRelation: Joi.string().trim().optional().allow(""),
  contactNo: Joi.string().trim().required(),
  alternateContactNo: Joi.string().trim().optional().allow(""),
  email: Joi.string().trim().email().optional().allow(""),
  occupation: Joi.string().trim().optional().allow(""),
  annualIncome: Joi.number().min(0).optional(),
});

const parentGuardianCustomParser = Joi.alternatives().try(
  parentGuardianJoiSchema,
  Joi.string().custom((value, helpers) => {
    try {
      const parsed = JSON.parse(value);
      const { error, value: val } = parentGuardianJoiSchema.validate(parsed, { abortEarly: false });
      if (error) {
        return helpers.message({ custom: `parentGuardian validation failed: ${error.message}` });
      }
      return val;
    } catch (err) {
      return helpers.message({ custom: "parentGuardian must be a valid JSON string or object" });
    }
  })
);

export const createStudentValidation = Joi.object({
  username: Joi.string().trim().required(),
  email: Joi.string().trim().email().required(),
  studentCode: Joi.string().trim().required(),
  rollNumber: Joi.string().trim().required(),
  name: Joi.string().trim().required(),
  dob: Joi.date().iso().required(),
  gender: Joi.string().trim().required(),
  bloodGroup: Joi.string().trim().optional().allow(""),
  nationality: Joi.string().trim().required(),
  religion: Joi.string().trim().optional().allow(""),
  category: Joi.string().trim().required(),
  aadharNo: Joi.string().trim().optional().allow(""),
  photo: Joi.string().trim().optional().allow(""),
  contactNo: Joi.string().trim().optional().allow(""),
  address: Joi.string().trim().required(),
  city: Joi.string().trim().required(),
  state: Joi.string().trim().required(),
  country: Joi.string().trim().required(),
  pincode: Joi.string().trim().required(),
  parentGuardian: parentGuardianCustomParser.required(),
  course: Joi.string().trim().optional().allow(""),
  className: Joi.string().trim().optional().allow(""),
  section: Joi.string().trim().optional().allow(""),
  currentSemester: Joi.alternatives().try(Joi.number().integer().min(1), Joi.string().trim().allow("")).optional(),
  academicYear: Joi.string().trim().required(),
  hostelStatus: Joi.string().trim().optional().allow(""),
  hostelRoomNo: Joi.string().trim().optional().allow(""),
  transportOpted: Joi.alternatives().try(Joi.boolean(), Joi.string().trim().allow("")).optional(),
  transportRoute: Joi.string().trim().optional().allow(""),
  admissionDate: Joi.date().iso().required(),
  remarks: Joi.string().trim().optional().allow(""),
  profilePhoto: Joi.any().optional(),
});

export const updateStudentValidation = Joi.object({
  username: Joi.string().trim().optional().allow(""),
  email: Joi.string().trim().email().optional().allow(""),
  studentCode: Joi.string().trim().optional().allow(""),
  rollNumber: Joi.string().trim().optional().allow(""),
  name: Joi.string().trim().optional().allow(""),
  dob: Joi.alternatives().try(Joi.date().iso(), Joi.string().trim().allow("")).optional(),
  gender: Joi.string().trim().optional().allow(""),
  bloodGroup: Joi.string().trim().optional().allow(""),
  nationality: Joi.string().trim().optional().allow(""),
  religion: Joi.string().trim().optional().allow(""),
  category: Joi.string().trim().optional().allow(""),
  aadharNo: Joi.string().trim().optional().allow(""),
  contactNo: Joi.string().trim().optional().allow(""),
  address: Joi.string().trim().optional().allow(""),
  city: Joi.string().trim().optional().allow(""),
  state: Joi.string().trim().optional().allow(""),
  country: Joi.string().trim().optional().allow(""),
  pincode: Joi.string().trim().optional().allow(""),
  parentGuardian: parentGuardianCustomParser.optional(),
  course: Joi.string().trim().optional().allow(""),
  className: Joi.string().trim().optional().allow(""),
  section: Joi.string().trim().optional().allow(""),
  currentSemester: Joi.alternatives().try(Joi.number().integer().min(1), Joi.string().trim().allow("")).optional(),
  academicYear: Joi.string().trim().optional().allow(""),
  hostelStatus: Joi.string().trim().optional().allow(""),
  hostelRoomNo: Joi.string().trim().optional().allow(""),
  transportOpted: Joi.alternatives().try(Joi.boolean(), Joi.string().trim().allow("")).optional(),
  transportRoute: Joi.string().trim().optional().allow(""),
  admissionDate: Joi.alternatives().try(Joi.date().iso(), Joi.string().trim().allow("")).optional(),
  remarks: Joi.string().trim().optional().allow(""),
  status: Joi.string().trim().optional().allow(""),
  profilePhoto: Joi.any().optional(),
}).min(1);
