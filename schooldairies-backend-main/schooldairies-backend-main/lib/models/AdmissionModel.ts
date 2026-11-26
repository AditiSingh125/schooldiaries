import { model, Schema } from "mongoose";
import { IAdmissionDoc, IAdmissionModel } from "../schemas";
import {
  ADMISSION_TYPE,
  ADMISSION_STATUS,
  GENDER,
  CATEGORY,
  ENTITY_TYPE,
  DOCUMENT_TYPE,
  PAYMENT_STATUS,
} from "../enums/admission.enums";

const admissionDocumentSchema = new Schema(
  {
    type: {
      type: String,
      enum: Object.values(DOCUMENT_TYPE),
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
    remarks: {
      type: String,
      trim: true,
    },
  },
  { _id: false },
);

const previousEducationSchema = new Schema(
  {
    institutionName: {
      type: String,
      trim: true,
      required: true,
    },
    board: {
      type: String,
      trim: true,
    },
    university: {
      type: String,
      trim: true,
    },
    yearOfPassing: {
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
    rollNumber: {
      type: String,
      trim: true,
    },
  },
  { _id: false },
);

const parentGuardianSchema = new Schema(
  {
    fatherName: {
      type: String,
      trim: true,
      required: true,
    },
    motherName: {
      type: String,
      trim: true,
      required: true,
    },
    guardianName: {
      type: String,
      trim: true,
    },
    guardianRelation: {
      type: String,
      trim: true,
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
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    occupation: {
      type: String,
      trim: true,
    },
    annualIncome: {
      type: Number,
      min: 0,
    },
  },
  { _id: false },
);

const admissionSchema = new Schema<IAdmissionDoc>(
  {
    entityType: {
      type: String,
      enum: Object.values(ENTITY_TYPE),
      required: true,
    },
    entityId: {
      type: "ObjectID",
      required: true,
      refPath: "entityType",
    },
    createdBy: {
      type: "ObjectID",
      ref: "User",
      required: true,
    },
    collegeId: {
      type: "ObjectID",
      ref: "College",
    },
    collegeKey: {
      type: String,
      trim: true,
    },
    applicationNo: {
      type: String,
      trim: true,
      required: true,
      unique: true,
    },
    admissionType: {
      type: String,
      enum: Object.values(ADMISSION_TYPE),
      required: true,
    },
    academicYear: {
      type: String,
      trim: true,
      required: true,
    },
    appliedFor: {
      type: String,
      trim: true,
      required: true,
    },
    studentName: {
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
    religion: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      enum: Object.values(CATEGORY),
      required: true,
    },
    aadharNo: {
      type: String,
      trim: true,
    },
    photo: {
      type: String,
      trim: true,
    },
    parentGuardian: {
      type: parentGuardianSchema,
      required: true,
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
    previousEducation: {
      type: previousEducationSchema,
    },
    documents: {
      type: [admissionDocumentSchema],
      default: [],
    },
    admissionStatus: {
      type: String,
      enum: Object.values(ADMISSION_STATUS),
      default: ADMISSION_STATUS.PENDING,
    },
    interviewDate: {
      type: Date,
    },
    interviewRemarks: {
      type: String,
      trim: true,
    },
    reviewedBy: {
      type: "ObjectID",
      ref: "User",
    },
    reviewedAt: {
      type: Date,
    },
    rejectionReason: {
      type: String,
      trim: true,
    },
    feeAmount: {
      type: Number,
      min: 0,
    },
    feePaid: {
      type: Number,
      min: 0,
      default: 0,
    },
    paymentStatus: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      default: PAYMENT_STATUS.PENDING,
    },
    transactionId: {
      type: String,
      trim: true,
    },
    assignedRollNumber: {
      type: String,
      trim: true,
    },
    assignedSection: {
      type: String,
      trim: true,
    },
    assignedCourse: {
      type: String,
      trim: true,
    },
    assignedSemester: {
      type: Number,
      min: 1,
    },
    enrolledStudentId: {
      type: "ObjectID",
      ref: "Student",
    },
    enrolledAt: {
      type: Date,
    },
    remarks: {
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

admissionSchema.index({ entityType: 1, entityId: 1, academicYear: 1 });
admissionSchema.index({ admissionStatus: 1 });

export const Admission = model<IAdmissionDoc, IAdmissionModel>(
  "Admission",
  admissionSchema,
  "admissions",
);