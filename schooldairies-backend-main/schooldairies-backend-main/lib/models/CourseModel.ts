import { model, Schema } from "mongoose";
import { ICourseDoc, ICourseModel } from "../schemas";
import { ENTITY_TYPE } from "../enums/admission.enums";
import {
  COURSE_LEVEL,
  COURSE_TYPE,
  COURSE_STATUS,
  DURATION_UNIT,
  FEE_FREQUENCY,
} from "../enums/course.enum";

const subjectSchema = new Schema(
  {
    name: {
      type: String,
      trim: true,
      required: true,
    },
    code: {
      type: String,
      trim: true,
      required: true,
    },
    credits: {
      type: Number,
      min: 0,
    },
    semester: {
      type: Number,
      min: 1,
    },
    isElective: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false },
);

const feeComponentSchema = new Schema(
  {
    name: {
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
      default: FEE_FREQUENCY.YEARLY,
    },
    semester: {
      type: Number,
      min: 1,
    },
    isOptional: {
      type: Boolean,
      default: false,
    },
    isRefundable: {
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

const semesterFeeSchema = new Schema(
  {
    semester: {
      type: Number,
      required: true,
      min: 1,
    },
    feeComponents: {
      type: [feeComponentSchema],
      default: [],
    },
    totalFee: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false },
);

const courseSchema = new Schema<ICourseDoc>(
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
    courseName: {
      type: String,
      trim: true,
      required: true,
    },
    courseCode: {
      type: String,
      trim: true,
      required: true,
    },
    shortName: {
      type: String,
      trim: true,
    },
    department: {
      type: String,
      trim: true,
    },
    level: {
      type: String,
      enum: Object.values(COURSE_LEVEL),
      required: true,
    },
    courseType: {
      type: String,
      enum: Object.values(COURSE_TYPE),
      default: COURSE_TYPE.FULL_TIME,
    },
    duration: {
      type: Number,
      required: true,
      min: 0,
    },
    durationUnit: {
      type: String,
      enum: Object.values(DURATION_UNIT),
      required: true,
    },
    totalSemesters: {
      type: Number,
      min: 1,
    },
    description: {
      type: String,
      trim: true,
    },
    eligibilityCriteria: {
      type: String,
      trim: true,
    },
    minimumPercentage: {
      type: Number,
      min: 0,
      max: 100,
    },
    entranceExamRequired: {
      type: Boolean,
      default: false,
    },
    entranceExamNames: {
      type: [String],
      default: undefined,
    },
    totalSeats: {
      type: Number,
      required: true,
      min: 0,
    },
    availableSeats: {
      type: Number,
      required: true,
      min: 0,
    },
    subjects: {
      type: [subjectSchema],
      default: undefined,
    },
    feeComponents: {
      type: [feeComponentSchema],
      default: [],
    },
    semesterWiseFee: {
      type: [semesterFeeSchema],
      default: undefined,
    },
    totalCourseFee: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    affiliatedUniversity: {
      type: String,
      trim: true,
    },
    approvedBy: {
      type: [String],
      default: undefined,
    },
    status: {
      type: String,
      enum: Object.values(COURSE_STATUS),
      default: COURSE_STATUS.ACTIVE,
    },
    academicYear: {
      type: String,
      trim: true,
      required: true,
    },
    hodName: {
      type: String,
      trim: true,
    },
    hodContactNo: {
      type: String,
      trim: true,
    },
    hodEmail: {
      type: String,
      trim: true,
      lowercase: true,
    },
  },
  {
    timestamps: true,
    toObject: { getters: true },
    toJSON: { getters: true },
  },
);

courseSchema.index(
  { entityType: 1, entityId: 1, courseCode: 1 },
  { unique: true },
);
courseSchema.index({ entityType: 1, entityId: 1, status: 1 });

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function expandMonthlyFeeComponents(feeComponents: any[]): any[] {
  if (!Array.isArray(feeComponents)) return [];
  const expanded: any[] = [];

  for (const fee of feeComponents) {
    if (!fee) continue;
    const isMonthly =
      fee.frequency === FEE_FREQUENCY.MONTHLY || fee.frequency === "Monthly";

    if (isMonthly) {
      const nameStr = fee.name || "";
      const alreadyExpanded = MONTHS.some(
        (m) => nameStr.includes(`(${m})`) || nameStr.includes(`- ${m}`),
      );
      if (alreadyExpanded) {
        expanded.push(fee);
      } else {
        const baseObj = typeof fee.toObject === "function" ? fee.toObject() : fee;
        for (const month of MONTHS) {
          expanded.push({
            ...baseObj,
            name: `${nameStr} (${month})`,
            frequency: FEE_FREQUENCY.MONTHLY,
          });
        }
      }
    } else {
      expanded.push(fee);
    }
  }

  return expanded;
}

courseSchema.pre("save", function () {
  if (this.feeComponents?.length) {
    this.feeComponents = expandMonthlyFeeComponents(this.feeComponents);
    this.totalCourseFee = this.feeComponents.reduce(
      (sum, fee) => sum + (fee.amount || 0),
      0,
    );
  }

  if (this.semesterWiseFee?.length) {
    this.semesterWiseFee.forEach((sem) => {
      if (sem.feeComponents?.length) {
        sem.feeComponents = expandMonthlyFeeComponents(sem.feeComponents);
      }
      sem.totalFee = sem.feeComponents.reduce(
        (sum, fee) => sum + (fee.amount || 0),
        0,
      );
    });

    if (!this.feeComponents?.length) {
      this.totalCourseFee = this.semesterWiseFee.reduce(
        (sum, sem) => sum + (sem.totalFee || 0),
        0,
      );
    }
  }
});

export const Course = model<ICourseDoc, ICourseModel>(
  "Course",
  courseSchema,
  "courses",
);