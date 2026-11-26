import { model, Schema } from "mongoose";
import { IFacultyDoc, IFacultyModel } from "../schemas";
import { GENDER } from "../enums/admission.enums";
import {
  FACULTY_DESIGNATION,
  EMPLOYMENT_TYPE,
  FACULTY_STATUS,
  QUALIFICATION_LEVEL,
} from "../enums/faculty.enums";

const qualificationSchema = new Schema(
  {
    level: {
      type: String,
      enum: Object.values(QUALIFICATION_LEVEL),
      required: true,
    },
    degreeName: {
      type: String,
      trim: true,
      required: true,
    },
    specialization: {
      type: String,
      trim: true,
    },
    institution: {
      type: String,
      trim: true,
      required: true,
    },
    university: {
      type: String,
      trim: true,
    },
    yearOfCompletion: {
      type: Number,
      required: true,
    },
    percentage: {
      type: Number,
      min: 0,
      max: 100,
    },
    grade: {
      type: String,
      trim: true,
    },
  },
  { _id: false },
);

const assignedSubjectSchema = new Schema(
  {
    course: {
      type: "ObjectID",
      ref: "Course",
    },
    courseName: {
      type: String,
      trim: true,
    },
    subjectCode: {
      type: String,
      trim: true,
    },
    subjectName: {
      type: String,
      trim: true,
    },
    semester: {
      type: Number,
      min: 1,
    },
    className: {
      type: String,
      trim: true,
    },
    section: {
      type: String,
      trim: true,
    },
    academicYear: {
      type: String,
      trim: true,
    },
    isClassTeacher: {
      type: Boolean,
      default: false,
    },
    assignedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

const experienceSchema = new Schema(
  {
    organizationName: {
      type: String,
      trim: true,
      required: true,
    },
    designation: {
      type: String,
      trim: true,
      required: true,
    },
    fromDate: {
      type: Date,
      required: true,
    },
    toDate: {
      type: Date,
    },
    isCurrent: {
      type: Boolean,
      default: false,
    },
    description: {
      type: String,
      trim: true,
    },
  },
  { _id: false },
);

const facultyDocumentSchema = new Schema(
  {
    type: {
      type: String,
      trim: true,
      required: true,
    },
    url: {
      type: String,
      trim: true,
      required: true,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    verifiedBy: {
      type: "ObjectID",
      ref: "User",
    },
    verifiedAt: {
      type: Date,
    },
  },
  { _id: false },
);

const facultySchema = new Schema<IFacultyDoc>(
  {
    schoolId: {
      type: "ObjectID",
      ref: "OnboardedSchool",
    },
    schoolKey: {
      type: String,
      trim: true,
    },
    collegeId: {
      type: "ObjectID",
      ref: "College",
    },
    college: {
      type: "ObjectID",
      ref: "College",
    },
    collegeKey: {
      type: String,
      trim: true,
    },
    createdBy: {
      type: "ObjectID",
      ref: "User",
      required: true,
    },
    userId: {
      type: "ObjectID",
      ref: "User",
    },
    user: {
      type: "ObjectID",
      ref: "User",
    },
    employeeCode: {
      type: String,
      trim: true,
      required: true,
    },
    name: {
      type: String,
      trim: true,
      required: true,
    },
    dob: {
      type: Date,
      required: true,
    },
    gender: {
      type: String,
      enum: Object.values(GENDER),
      required: true,
    },
    bloodGroup: {
      type: String,
      trim: true,
    },
    nationality: {
      type: String,
      trim: true,
      required: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      required: true,
    },
    contactNo: {
      type: String,
      trim: true,
      required: true,
    },
    alternateContactNo: {
      type: String,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
      required: true,
    },
    city: {
      type: String,
      trim: true,
      required: true,
    },
    state: {
      type: String,
      trim: true,
      required: true,
    },
    country: {
      type: String,
      trim: true,
      required: true,
    },
    pincode: {
      type: String,
      trim: true,
      required: true,
    },
    photo: {
      type: String,
      trim: true,
    },
    department: {
      type: String,
      trim: true,
    },
    designation: {
      type: String,
      enum: Object.values(FACULTY_DESIGNATION),
      required: true,
    },
    employmentType: {
      type: String,
      enum: Object.values(EMPLOYMENT_TYPE),
      default: EMPLOYMENT_TYPE.FULL_TIME,
    },
    dateOfJoining: {
      type: Date,
      required: true,
    },
    dateOfLeaving: {
      type: Date,
    },
    qualifications: {
      type: [qualificationSchema],
      default: [],
    },
    experience: {
      type: [experienceSchema],
      default: undefined,
    },
    totalExperienceYears: {
      type: Number,
      min: 0,
    },
    assignedSubjects: {
      type: [assignedSubjectSchema],
      default: [],
    },
    isClassTeacherOf: {
      type: String,
      trim: true,
    },
    specializations: {
      type: [String],
      default: undefined,
    },
    researchPublications: {
      type: [String],
      default: undefined,
    },
    salary: {
      type: Number,
      min: 0,
    },
    panNo: {
      type: String,
      trim: true,
    },
    aadharNo: {
      type: String,
      trim: true,
    },
    bankAccountNo: {
      type: String,
      trim: true,
    },
    bankIFSC: {
      type: String,
      trim: true,
    },
    documents: {
      type: [facultyDocumentSchema],
      default: undefined,
    },
    status: {
      type: String,
      enum: Object.values(FACULTY_STATUS),
      default: FACULTY_STATUS.ACTIVE,
    },
    remarks: {
      type: String,
      trim: true,
    },
    faceSignature: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
    toObject: { getters: true },
    toJSON: { getters: true },
  },
);

facultySchema.index({ schoolKey: 1, employeeCode: 1 }, { unique: true, sparse: true });
facultySchema.index({ collegeKey: 1, employeeCode: 1 }, { unique: true, sparse: true });
facultySchema.index({ schoolKey: 1, email: 1 }, { unique: true, sparse: true });
facultySchema.index({ collegeKey: 1, email: 1 }, { unique: true, sparse: true });
facultySchema.index({ "assignedSubjects.course": 1 });
facultySchema.index({ "assignedSubjects.subjectCode": 1 });
facultySchema.index({ status: 1 });

facultySchema.pre("validate", async function (this: IFacultyDoc) {
  if (!this.schoolId && !this.collegeId) {
    throw new Error("Either schoolId or collegeId is required");
  }
  if (this.schoolId && this.collegeId) {
    throw new Error("Cannot set both schoolId and collegeId");
  }
});

export const Faculty = model<IFacultyDoc, IFacultyModel>(
  "Faculty",
  facultySchema,
  "faculties",
);