import { model, Schema } from "mongoose";
import { IStudentDocument, IStudentModel } from "../schemas";
import { GENDER, CATEGORY } from "../enums/admission.enums";
import {
  STUDENT_STATUS,
  FEE_PAYMENT_STATUS,
  BLOOD_GROUP,
  HOSTEL_STATUS,
  ATTENDANCE_STATUS,
} from "../enums/student.enums";
import { FEE_FREQUENCY } from "../enums";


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

const studentFeePaymentSchema = new Schema(
  {
    feeComponentName: {
      type: String,
      trim: true,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    frequency: {
      type: String,
      enum: Object.values(FEE_FREQUENCY),
      required: true,
    },
    semester: {
      type: Number,
      min: 1,
    },
    amountPaid: {
      type: Number,
      default: 0,
      min: 0,
    },
    balance: {
      type: Number,
      default: 0,
      min: 0,
    },
    paymentStatus: {
      type: String,
      enum: Object.values(FEE_PAYMENT_STATUS),
      default: FEE_PAYMENT_STATUS.PENDING,
    },
    dueDate: {
      type: Date,
    },
    lastPaidDate: {
      type: Date,
    },
    transactionIds: {
      type: [String],
      default: undefined,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
    },
    scholarship: {
      type: Number,
      default: 0,
      min: 0,
    },
    fine: {
      type: Number,
      default: 0,
      min: 0,
    },
    waiver: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { _id: false },
);

const academicRecordSchema = new Schema(
  {
    academicYear: {
      type: String,
      trim: true,
      required: true,
    },
    semester: {
      type: Number,
      min: 1,
    },
    course: {
      type: "ObjectID",
      ref: "Course",
    },
    className: {
      type: String,
      trim: true,
    },
    section: {
      type: String,
      trim: true,
    },
    rollNumber: {
      type: String,
      trim: true,
      required: true,
    },
    result: {
      type: String,
      trim: true,
    },
    percentage: {
      type: Number,
      min: 0,
      max: 100,
    },
    cgpa: {
      type: Number,
      min: 0,
      max: 10,
    },
    promoted: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false },
);

const studentDocumentSchema = new Schema(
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

const subjectAttendanceSummarySchema = new Schema(
  {
    subject: {
      type: "ObjectID",
      ref: "Course",
    },
    subjectName: {
      type: String,
      trim: true,
      required: true,
    },
    totalClasses: {
      type: Number,
      default: 0,
      min: 0,
    },
    presentCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    absentCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    leaveCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    attendancePercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
  },
  { _id: false },
);

const monthlyAttendanceSummarySchema = new Schema(
  {
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    year: {
      type: Number,
      required: true,
    },
    totalDays: {
      type: Number,
      default: 0,
      min: 0,
    },
    presentDays: {
      type: Number,
      default: 0,
      min: 0,
    },
    absentDays: {
      type: Number,
      default: 0,
      min: 0,
    },
    leaveDays: {
      type: Number,
      default: 0,
      min: 0,
    },
    attendancePercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
  },
  { _id: false },
);

const attendanceSummarySchema = new Schema(
  {
    totalClasses: {
      type: Number,
      default: 0,
      min: 0,
    },
    presentCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    absentCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    leaveCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    overallAttendancePercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    lastMarkedDate: {
      type: Date,
    },
    lastMarkedStatus: {
      type: String,
      enum: Object.values(ATTENDANCE_STATUS),
    },
    monthlySummary: {
      type: [monthlyAttendanceSummarySchema],
      default: undefined,
    },
    subjectWiseSummary: {
      type: [subjectAttendanceSummarySchema],
      default: undefined,
    },
  },
  { _id: false },
);

const studentAttendanceRecordHistorySchema = new Schema(
  {
    date: {
      type: Date,
      required: true,
    },
    classId: {
      type: Schema.Types.ObjectId,
      ref: "Class",
      required: true,
    },
    status: {
      type: String,
      enum: ["Present", "Absent", "Leave"],
      required: true,
    },
    markedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { _id: false }
);

const studentSchema = new Schema<IStudentDocument>(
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
    collegeKey: {
      type: String,
      trim: true,
    },
    admissionId: {
      type: "ObjectID",
      ref: "Admission",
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
    studentCode: {
      type: String,
      trim: true,
      required: true,
    },
    rollNumber: {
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
      enum: Object.values(BLOOD_GROUP),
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
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    contactNo: {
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
    parentGuardian: {
      type: parentGuardianSchema,
      required: true,
    },
    course: {
      type: "ObjectID",
      ref: "Course",
    },
    className: {
      type: String,
      trim: true,
    },
    section: {
      type: String,
      trim: true,
    },
    currentSemester: {
      type: Number,
      min: 1,
    },
    academicYear: {
      type: String,
      trim: true,
      required: true,
    },
    hostelStatus: {
      type: String,
      enum: Object.values(HOSTEL_STATUS),
      default: HOSTEL_STATUS.DAY_SCHOLAR,
    },
    hostelRoomNo: {
      type: String,
      trim: true,
    },
    transportOpted: {
      type: Boolean,
      default: false,
    },
    transportRoute: {
      type: String,
      trim: true,
    },
    academicHistory: {
      type: [academicRecordSchema],
      default: undefined,
    },
    feePayments: {
      type: [studentFeePaymentSchema],
      default: [],
    },
    totalFeeDue: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalFeePaid: {
      type: Number,
      default: 0,
      min: 0,
    },
    attendanceSummary: {
      type: attendanceSummarySchema,
      default: undefined,
    },
    attendanceDays: {
      type: [studentAttendanceRecordHistorySchema],
      default: undefined,
    },
    documents: {
      type: [studentDocumentSchema],
      default: undefined,
    },
    status: {
      type: String,
      enum: Object.values(STUDENT_STATUS),
      default: STUDENT_STATUS.ACTIVE,
    },
    admissionDate: {
      type: Date,
      required: true,
    },
    graduationDate: {
      type: Date,
    },
    transferCertificateNo: {
      type: String,
      trim: true,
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

studentSchema.index({ schoolKey: 1, studentCode: 1 }, { unique: true, sparse: true });
studentSchema.index({ collegeKey: 1, studentCode: 1 }, { unique: true, sparse: true });
studentSchema.index({ schoolKey: 1, academicYear: 1, rollNumber: 1 }, { unique: true, sparse: true });
studentSchema.index({ collegeKey: 1, academicYear: 1, rollNumber: 1 }, { unique: true, sparse: true });
studentSchema.index({ status: 1 });
studentSchema.index({ course: 1 });
studentSchema.index({ collegeId: 1 });
studentSchema.index({ schoolId: 1 });
studentSchema.index({ collegeId: 1, status: 1 });
studentSchema.index({ schoolId: 1, status: 1 });
studentSchema.index({ collegeId: 1, createdAt: -1 });
studentSchema.index({ schoolId: 1, createdAt: -1 });
studentSchema.index({ collegeId: 1, collegeKey: 1 });
studentSchema.index({ schoolId: 1, schoolKey: 1 });

studentSchema.pre("validate", async function (this: IStudentDocument) {
  if (!this.schoolId && !this.collegeId) {
    throw new Error("Either schoolId or collegeId is required");
  }
  if (this.schoolId && this.collegeId) {
    throw new Error("Cannot set both schoolId and collegeId");
  }
});

studentSchema.pre("save", async function (this: IStudentDocument) {
  if (this.feePayments?.length) {
    this.feePayments.forEach((fee: any) => {
      const extra = fee.fine || 0;
      const deductions = (fee.amountPaid || 0) + (fee.discount || 0) + (fee.scholarship || 0) + (fee.waiver || 0);
      fee.balance = Math.max(0, (fee.amount + extra) - deductions);
      if (fee.balance <= 0) {
        fee.paymentStatus = FEE_PAYMENT_STATUS.PAID;
      } else if (deductions > 0) {
        fee.paymentStatus = FEE_PAYMENT_STATUS.PARTIAL;
      } else {
        fee.paymentStatus = FEE_PAYMENT_STATUS.PENDING;
      }
    });

    this.totalFeePaid = this.feePayments.reduce(
      (sum: number, fee: any) => sum + (fee.amountPaid || 0) + (fee.discount || 0) + (fee.scholarship || 0) + (fee.waiver || 0),
      0,
    );
    this.totalFeeDue = this.feePayments.reduce(
      (sum: number, fee: any) => sum + fee.balance,
      0,
    );
  }
});

export const Student = model<IStudentDocument, IStudentModel>(
  "Student",
  studentSchema,
  "students",
);